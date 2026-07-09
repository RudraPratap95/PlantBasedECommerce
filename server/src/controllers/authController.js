const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const { sendRegistrationEmail, sendVerificationEmail } = require('../utils/emailService');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const crypto = require('crypto');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
    const { username, email, password, fullName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
        $or: [{ email }, { username }]
    });

    if (existingUser) {
        throw new ApiError(400, 'User with this email or username already exists');
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create new user (isVerified: false by default)
    const user = await User.create({
        username,
        email,
        password,
        fullName,
        verificationToken
    });

    if (!user) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    // Send verification email
    try {
        await sendVerificationEmail(user, verificationToken);
    } catch (emailError) {
        console.error('Failed to send verification email:', emailError);
        // We still allow registration, but user will need to resend verification
    }

    return res.status(201).json(
        new ApiResponse(201, {
            _id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName
        }, "Registration successful. Please check your email to verify your account. If you don't receive the verification email, please check your spam/junk folder.")
    );
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Check if email and password are provided
    if (!email || !password) {
        throw new ApiError(400, 'Please provide email and password');
    }

    // Find user by email
    const user = await User.findOne({ email });

    // Check user and password
    if (!user || !(await user.isPasswordCorrect(password))) {
        throw new ApiError(401, 'Invalid credentials');
    }

    // Check if email is verified
    if (!user.isVerified) {
        throw new ApiError(403, 'Please verify your email address to login');
    }

    // Check if 2FA is enabled
    if (user.securitySettings.twoFactorEnabled) {
        return res.status(200).json(
            new ApiResponse(200, {
                requiresTwoFactor: true,
                userId: user._id
            }, "2FA verification required")
        );
    }

    // Generate tokens (only if 2FA is not enabled)
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    return res.status(200).json(
        new ApiResponse(200, {
            _id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            accessToken,
            refreshToken
        }, "Login successful")
    );
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    return res.status(200).json(
        new ApiResponse(200, user, "User profile fetched successfully")
    );
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    user.fullName = req.body.name || req.body.fullName || user.fullName;
    user.phoneNo = req.body.phone || user.phoneNo;
    user.avatar = req.body.avatar || user.avatar;

    if (req.body.addresses) {
        user.addresses = req.body.addresses;
    }

    if (req.body.notificationPreferences) {
        user.notificationPreferences = {
            ...user.notificationPreferences,
            ...req.body.notificationPreferences
        };
    }

    if (req.body.securitySettings) {
        if (req.body.securitySettings.twoFactorEnabled !== undefined) {
            user.securitySettings.twoFactorEnabled = req.body.securitySettings.twoFactorEnabled;
        }
    }

    if (req.body.password) {
        user.password = req.body.password;
        user.securitySettings.lastPasswordChange = Date.now();
    }

    const updatedUser = await user.save();

    return res.status(200).json(
        new ApiResponse(200, {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            fullName: updatedUser.fullName,
            phone: updatedUser.phoneNo,
            avatar: updatedUser.avatar,
            addresses: updatedUser.addresses,
            notificationPreferences: updatedUser.notificationPreferences,
            securitySettings: updatedUser.securitySettings,
            createdAt: updatedUser.createdAt,
            role: updatedUser.role
        }, "Profile updated successfully")
    );
});

/**
 * @desc    Verify email address
 * @route   GET /api/auth/verify-email
 * @access  Public
 */
const verifyEmail = asyncHandler(async (req, res) => {
    const { token } = req.query;

    if (!token) {
        throw new ApiError(400, 'Verification token is missing');
    }

    const user = await User.findOne({ verificationToken: token });

    if (!user) {
        throw new ApiError(400, 'Invalid or expired verification token');
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    // Send welcome email after successful verification
    try {
        await sendRegistrationEmail(user);
    } catch (error) {
        console.error('Failed to send welcome email:', error);
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Email verified successfully. You can now login.")
    );
});

const googleLogin = asyncHandler(async (req, res) => {
    const { token } = req.body; // Access Token from frontend

    try {
        // Verify Access Token via Google UserInfo Endpoint
        const googleResponse = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!googleResponse.ok) {
            throw new Error('Failed to fetch user info from Google');
        }

        const { name, email, picture, sub: googleId } = await googleResponse.json();

        let user = await User.findOne({
            $or: [{ googleId }, { email }]
        });

        if (!user) {
            // Create new user
            const password = crypto.randomBytes(16).toString('hex'); // Random password
            const username = email.split('@')[0] + Math.floor(Math.random() * 1000);

            user = await User.create({
                fullName: name,
                username: username,
                email,
                password,
                avatar: picture,
                googleId,
                isVerified: true // Google users are already verified
            });

            // Send welcome email (optional, but good for UX)
            try {
                await sendRegistrationEmail(user);
            } catch (error) {
                console.error('Failed to send welcome email:', error);
            }

        } else if (!user.googleId) {
            // Link existing user to Google
            user.googleId = googleId;
            if (!user.avatar) user.avatar = picture;
            if (!user.isVerified) user.isVerified = true; // Verify if not already
            await user.save({ validateBeforeSave: false });
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        return res.status(200).json(
            new ApiResponse(200, {
                _id: user._id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                accessToken,
                refreshToken
            }, "Google login successful")
        );

    } catch (error) {
        throw new ApiError(401, "Invalid Google Token");
    }
});

module.exports = {
    register,
    login,
    verifyEmail,
    googleLogin,
    getMe,
    updateProfile
};
