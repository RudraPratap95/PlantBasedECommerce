const mongoose = require('mongoose');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { sendSellerStatusEmail } = require('../utils/emailService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const generatePassword = () => Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating refresh and access token");
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, username, phoneNo } = req.body;

  if ([fullName, email, username, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }

  const existedUser = await User.findOne({
    $or: [{ username }, { email }]
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists");
  }

  const user = await User.create({
    fullName,
    avatar: "", // Placeholder, can be updated later
    email,
    password,
    username: username.toLowerCase(),
    phoneNo // Optional
  });

  const createdUser = await User.findById(user._id).select("-password -refreshToken");

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  // Generate tokens immediately upon registration (Auto-login)
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  };

  return res.status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(200, createdUser, "User registered successfully")
    );
});

// Google login moved to authController


const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (!username && !email) {
    throw new ApiError(400, "Username or email is required");
  }

  const user = await User.findOne({
    $or: [{ username }, { email }]
  });

  if (!user) {
    throw new ApiError(404, "User does not exist");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  };

  return res.status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(200, { user: loggedInUser, accessToken, refreshToken }, "User logged in successfully")
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1
      }
    },
    {
      new: true
    }
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  };

  return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or used");
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshTokens(user._id);

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production"
    };

    return res.status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(200, { accessToken, refreshToken: newRefreshToken }, "Access token refreshed")
      );

  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user?._id);
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid old password");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "User fetched successfully"));
});

const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, email, phoneNo } = req.body;

  if (!fullName || !email) {
    throw new ApiError(400, "All fields are required");
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        fullName,
        email,
        phoneNo
      }
    },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user, "Account details updated successfully"));
});

const updateUserAvatar = asyncHandler(async (req, res) => {
  const { avatar } = req.body; // Assuming sending URL for now

  if (!avatar) {
    throw new ApiError(400, "Avatar URL is required");
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        avatar: avatar
      }
    },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user, "Avatar updated successfully"));
});

// Address Management
const addAddress = asyncHandler(async (req, res) => {
  const addressData = req.body;

  // Validate required address fields
  if (!addressData.street || !addressData.city || !addressData.state || !addressData.zip) {
    throw new ApiError(400, "Street, City, State and Zip code are required");
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $push: {
        addresses: addressData
      }
    },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user.addresses, "Address added successfully"));
});

const updateAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;
  const addressUpdate = req.body;

  const user = await User.findOneAndUpdate(
    { "_id": req.user._id, "addresses._id": addressId },
    {
      $set: {
        "addresses.$": { ...addressUpdate, _id: addressId }
      }
    },
    { new: true }
  ).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "Address not found");
  }

  return res.status(200).json(new ApiResponse(200, user.addresses, "Address updated successfully"));
});

const deleteAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $pull: {
        addresses: { _id: addressId }
      }
    },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, user.addresses, "Address deleted successfully"));
});

// Admin Controllers
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select("-password -refreshToken");
  return res.status(200).json(
    new ApiResponse(200, users, "Users fetched successfully")
  );
});

const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndDelete(id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "User deleted successfully")
  );
});

// @desc    Get pending seller applications
// @route   GET /api/users/admin/sellers/pending
// @access  Private/Admin
const getPendingSellers = asyncHandler(async (req, res) => {
  const pendingSellers = await User.find({
    'businessDetails.verificationStatus': 'pending'
  }).select('fullName email username businessDetails createdAt avatar');

  return res.status(200).json(
    new ApiResponse(200, pendingSellers, "Pending seller applications fetched successfully")
  );
});

// @desc    Approve a seller application
// @route   PATCH /api/users/admin/sellers/:id/approve
// @access  Private/Admin
const approveSeller = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.businessDetails?.verificationStatus !== 'pending') {
    throw new ApiError(400, "User does not have a pending application");
  }

  const currentDetails = user.businessDetails ? user.businessDetails.toObject() : {};

  user.businessDetails = {
    ...currentDetails,
    verificationStatus: 'verified'
  };
  user.role = 'seller';

  // Mark modified for mixed type or nested object just in case
  user.markModified('businessDetails');
  await user.save();

  // Optionally send email notification here
  try {
    await sendSellerStatusEmail(user, 'verified');
  } catch (emailError) {
    console.error('Failed to send seller status email:', emailError);
  }

  return res.status(200).json(
    new ApiResponse(200, user, "Seller application approved successfully")
  );
});

// @desc    Reject a seller application
// @route   PATCH /api/users/admin/sellers/:id/reject
// @access  Private/Admin
const rejectSeller = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.businessDetails?.verificationStatus !== 'pending') {
    throw new ApiError(400, "User does not have a pending application");
  }

  const currentDetails = user.businessDetails ? user.businessDetails.toObject() : {};

  user.businessDetails = {
    ...currentDetails,
    verificationStatus: 'rejected'
  };

  user.markModified('businessDetails');
  await user.save();

  // Optionally send email notification here
  try {
    await sendSellerStatusEmail(user, 'rejected');
  } catch (emailError) {
    console.error('Failed to send seller status email:', emailError);
  }

  return res.status(200).json(
    new ApiResponse(200, user, "Seller application rejected successfully")
  );
});

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  addAddress,
  updateAddress,
  deleteAddress,
  getAllUsers,
  deleteUser,
  getPendingSellers,
  approveSeller,
  rejectSeller
};