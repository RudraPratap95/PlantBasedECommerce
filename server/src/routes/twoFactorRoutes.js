const express = require('express');
const router = express.Router();
const {
    setupTwoFactor,
    verifyAndEnableTwoFactor,
    verifyTwoFactorLogin,
    disableTwoFactor,
    regenerateBackupCodes
} = require('../controllers/twoFactorController');
const { verifyJWT } = require('../middleware/auth');

// Protected routes (require authentication)
router.post('/setup', verifyJWT, setupTwoFactor);
router.post('/verify-enable', verifyJWT, verifyAndEnableTwoFactor);
router.post('/disable', verifyJWT, disableTwoFactor);
router.post('/regenerate-backup', verifyJWT, regenerateBackupCodes);

// Public route (for login verification)
router.post('/verify-login', verifyTwoFactorLogin);

module.exports = router;
