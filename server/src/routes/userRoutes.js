const { Router } = require("express");
const {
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
} = require("../controllers/userController");
const { verifyJWT, verifyAdmin } = require("../middleware/auth");

const router = Router();

// Public Routes
router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/refresh-token").post(refreshAccessToken);

// Secured Routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/change-password").post(verifyJWT, changeCurrentPassword);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/update-account").patch(verifyJWT, updateAccountDetails);
router.route("/avatar").patch(verifyJWT, updateUserAvatar);

// Address Management
router.route("/address").post(verifyJWT, addAddress);
router.route("/address/:addressId").patch(verifyJWT, updateAddress).delete(verifyJWT, deleteAddress);

// Admin Routes
router.route("/admin/users").get(verifyJWT, verifyAdmin, getAllUsers);
router.route("/admin/users/:id").delete(verifyJWT, verifyAdmin, deleteUser);

// Admin Routes for Seller Verification
router.route("/admin/sellers/pending").get(verifyJWT, verifyAdmin, getPendingSellers);
router.route("/admin/sellers/:id/approve").patch(verifyJWT, verifyAdmin, approveSeller);
router.route("/admin/sellers/:id/reject").patch(verifyJWT, verifyAdmin, rejectSeller);

module.exports = router;
