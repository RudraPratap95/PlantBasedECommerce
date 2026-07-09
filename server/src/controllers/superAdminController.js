const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// Get all users (including admins)
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select("-password -refreshToken").sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, users, "Users fetched successfully")
  );
});

// Promote a user to admin
const promoteToAdmin = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === 'super_admin') {
    throw new ApiError(400, "Cannot change role of a super admin");
  }

  if (user.role === 'admin') {
    throw new ApiError(400, "User is already an admin");
  }

  user.role = 'admin';
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role
    }, "User promoted to admin successfully")
  );
});

// Demote an admin to regular user
const demoteToUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === 'super_admin') {
    throw new ApiError(400, "Cannot change role of a super admin");
  }

  if (user.role === 'user') {
    throw new ApiError(400, "User is already a regular user");
  }

  user.role = 'user';
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role
    }, "Admin demoted to user successfully")
  );
});

module.exports = {
  getAllUsers,
  promoteToAdmin,
  demoteToUser
};
