const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Setup 2FA - Generate secret and QR code
 * @route   POST /api/2fa/setup
 * @access  Private
 */
const setupTwoFactor = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    if (user.securitySettings.twoFactorEnabled) {
        throw new ApiError(400, '2FA is already enabled');
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
        name: `Nursery (${user.email})`,
        issuer: 'Nursery'
    });

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    // Temporarily store secret (not enabled yet)
    user.securitySettings.twoFactorSecret = secret.base32;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {
            secret: secret.base32,
            qrCode: qrCodeUrl
        }, 'Scan QR code with your authenticator app')
    );
});

/**
 * @desc    Verify and enable 2FA
 * @route   POST /api/2fa/verify-enable
 * @access  Private
 */
const verifyAndEnableTwoFactor = asyncHandler(async (req, res) => {
    const { token } = req.body;

    if (!token) {
        throw new ApiError(400, 'Verification code is required');
    }

    const user = await User.findById(req.user._id);

    if (!user || !user.securitySettings.twoFactorSecret) {
        throw new ApiError(400, 'Please setup 2FA first');
    }

    // Verify token
    const verified = speakeasy.totp.verify({
        secret: user.securitySettings.twoFactorSecret,
        encoding: 'base32',
        token: token,
        window: 2
    });

    if (!verified) {
        throw new ApiError(400, 'Invalid verification code');
    }

    // Generate backup codes
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
        backupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }

    // Enable 2FA
    user.securitySettings.twoFactorEnabled = true;
    user.securitySettings.twoFactorBackupCodes = backupCodes;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {
            backupCodes
        }, '2FA enabled successfully. Save these backup codes in a safe place.')
    );
});

/**
 * @desc    Verify 2FA code during login
 * @route   POST /api/2fa/verify-login
 * @access  Public
 */
const verifyTwoFactorLogin = asyncHandler(async (req, res) => {
    const { userId, token, isBackupCode } = req.body;

    if (!userId || !token) {
        throw new ApiError(400, 'User ID and token are required');
    }

    const user = await User.findById(userId);

    if (!user || !user.securitySettings.twoFactorEnabled) {
        throw new ApiError(400, 'Invalid request');
    }

    let verified = false;

    if (isBackupCode) {
        // Check backup code
        const codeIndex = user.securitySettings.twoFactorBackupCodes.indexOf(token.toUpperCase());
        if (codeIndex !== -1) {
            // Remove used backup code
            user.securitySettings.twoFactorBackupCodes.splice(codeIndex, 1);
            await user.save();
            verified = true;
        }
    } else {
        // Verify TOTP token
        verified = speakeasy.totp.verify({
            secret: user.securitySettings.twoFactorSecret,
            encoding: 'base32',
            token: token,
            window: 2
        });
    }

    if (!verified) {
        throw new ApiError(400, 'Invalid verification code');
    }

    // Generate tokens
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
        }, '2FA verification successful')
    );
});

/**
 * @desc    Disable 2FA
 * @route   POST /api/2fa/disable
 * @access  Private
 */
const disableTwoFactor = asyncHandler(async (req, res) => {
    const { password } = req.body;

    if (!password) {
        throw new ApiError(400, 'Password is required');
    }

    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    // Verify password
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, 'Invalid password');
    }

    // Disable 2FA
    user.securitySettings.twoFactorEnabled = false;
    user.securitySettings.twoFactorSecret = undefined;
    user.securitySettings.twoFactorBackupCodes = [];
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {}, '2FA disabled successfully')
    );
});

/**
 * @desc    Regenerate backup codes
 * @route   POST /api/2fa/regenerate-backup
 * @access  Private
 */
const regenerateBackupCodes = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    if (!user.securitySettings.twoFactorEnabled) {
        throw new ApiError(400, '2FA is not enabled');
    }

    // Generate new backup codes
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
        backupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }

    user.securitySettings.twoFactorBackupCodes = backupCodes;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {
            backupCodes
        }, 'Backup codes regenerated successfully')
    );
});

module.exports = {
    setupTwoFactor,
    verifyAndEnableTwoFactor,
    verifyTwoFactorLogin,
    disableTwoFactor,
    regenerateBackupCodes
};
