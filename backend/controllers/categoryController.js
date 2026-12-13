const Category = require("../models/Category");

// Lấy danh sách danh mục
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });

        res.json(categories);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách danh mục",
            error: error.message
        });
    }
};

// Thêm danh mục
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Tên danh mục không được để trống"
            });
        }

        const category = await Category.create({
            name,
            description
        });

        res.status(201).json({
            message: "Thêm danh mục thành công",
            category
        });
    } catch (error) {
        res.status(error.code === 11000 ? 400 : 500).json({
            message: error.code === 11000
                ? "Tên danh mục đã tồn tại"
                : "Lỗi thêm danh mục",
            error: error.message
        });
    }
};

module.exports = {
    getCategories,
    createCategory
};