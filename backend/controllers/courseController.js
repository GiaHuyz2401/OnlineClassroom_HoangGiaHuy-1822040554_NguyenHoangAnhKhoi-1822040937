const Course = require("../models/Course");

// Lấy danh sách khóa học
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            status: "published"
        })
            .populate("teacher", "fullName email")
            .populate("category", "name")
            .sort({ createdAt: -1 });

        res.json(courses);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách khóa học",
            error: error.message
        });
    }
};

// Lấy khóa học do giảng viên hiện tại tạo
const getMyCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            teacher: req.user.id
        })
            .populate("category", "name")
            .sort({ createdAt: -1 });

        res.json(courses);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy khóa học của giảng viên",
            error: error.message
        });
    }
};

// Tạo khóa học
const createCourse = async (req, res) => {
    try {
        const { title, description, category } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin khóa học"
            });
        }

        const course = await Course.create({
            title,
            description,
            category,
            teacher: req.user.id
        });

        res.status(201).json({
            message: "Tạo khóa học thành công",
            course
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi tạo khóa học",
            error: error.message
        });
    }
};

// Cập nhật khóa học
const updateCourse = async (req, res) => {
    try {
        const { title, description, category, status } = req.body;

        const course = await Course.findOne({
            _id: req.params.id,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                message: "Không tìm thấy khóa học hoặc bạn không có quyền"
            });
        }

        if (title !== undefined) course.title = title;
        if (description !== undefined) course.description = description;
        if (category !== undefined) course.category = category;
        if (status !== undefined) course.status = status;

        await course.save();

        res.json({
            message: "Cập nhật khóa học thành công",
            course
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi cập nhật khóa học",
            error: error.message
        });
    }
};

// Xóa khóa học
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findOneAndDelete({
            _id: req.params.id,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                message: "Không tìm thấy khóa học hoặc bạn không có quyền"
            });
        }

        res.json({
            message: "Xóa khóa học thành công"
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi xóa khóa học",
            error: error.message
        });
    }
};

module.exports = {
    getCourses,
    getMyCourses,
    createCourse,
    updateCourse,
    deleteCourse
};
