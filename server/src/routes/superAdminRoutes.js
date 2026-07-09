const { Router } = require("express");
const { verifyJWT, verifySuperAdmin } = require("../middleware/auth");
const {
  getAllUsers,
  promoteToAdmin,
  demoteToUser
} = require("../controllers/superAdminController");

const router = Router();

// All super admin routes must be protected by verifyJWT and verifySuperAdmin
router.use(verifyJWT, verifySuperAdmin);

router.route("/users").get(getAllUsers);
router.route("/promote/:userId").put(promoteToAdmin);
router.route("/demote/:userId").put(demoteToUser);

module.exports = router;
