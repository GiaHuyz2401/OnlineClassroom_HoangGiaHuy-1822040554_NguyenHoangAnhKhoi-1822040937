
const express = require("express");
const router = express.Router();

const {
    getUsers,
    lockUser,
    unlockUser
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin xem danh sách tài khoản
router.get("/", protect, authorize("admin"), getUsers);

// Admin khóa tài khoản
router.put("/:id/lock", protect, authorize("admin"), lockUser);

// Admin mở khóa tài khoản
router.put("/:id/unlock", protect, authorize("admin"), unlockUser);

module.exports = router;
