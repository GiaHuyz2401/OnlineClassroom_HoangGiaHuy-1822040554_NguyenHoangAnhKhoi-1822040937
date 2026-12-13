const express = require("express");
const router = express.Router();

const {
    register,
    login
} = require("../controllers/authController");

// API đăng ký
router.post("/register", register);

// API đăng nhập
router.post("/login", login);

module.exports = router;