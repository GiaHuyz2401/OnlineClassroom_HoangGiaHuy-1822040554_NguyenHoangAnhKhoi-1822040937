const express = require("express");
const router = express.Router();

const {
    getCategories,
    createCategory
} = require("../controllers/categoryController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");


// Xem danh sách danh mục
router.get("/", getCategories);

// Admin thêm danh mục
router.post(
    "/",
    protect,
    authorize("admin"),
    createCategory
);

module.exports = router;
