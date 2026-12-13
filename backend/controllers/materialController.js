
const Material = require("../models/Material");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Kiểm tra người dùng có quyền xem tài liệu khóa học
const canAccessCourse = async (courseId, user) => {
    const course = await Course.findById(courseId);

    if (!course) return false;

    if (course.teacher.toString() === user.id) return true;

    if (user.role === "student") {
        const enrollment = await Enrollment.findOne({
            student: user.id,
            course: courseId,
            status: "enrolled"
        });

        return !!enrollment;
    }

    return false;
};

// Teacher đăng tài liệu
const createMaterial = async (req, res) => {
    try {
        const { title, description, type, fileUrl, course } = req.body;

        if (!title || !type || !fileUrl || !course) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin tài liệu"
            });
        }

        if (!["pdf", "video", "link"].includes(type)) {
            return res.status(400).json({
                message: "Loại tài liệu không hợp lệ"
            });
        }

        const courseData = await Course.findOne({
            _id: course,
            teacher: req.user.id
        });

        if (!courseData) {
            return res.status(404).json({
                message: "Không tìm thấy khóa học hoặc bạn không có quyền"
            });
        }

        const material = await Material.create({
            title,
            description,
            type,
            fileUrl,
            course,
            teacher: req.user.id
        });

        res.status(201).json({
            message: "Đăng tài liệu thành công",
            material
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi đăng tài liệu",
            error: error.message
        });
    }
};

// Xem tài liệu trong khóa học
const getMaterials = async (req, res) => {
    try {
        const { courseId } = req.params;

        const allowed = await canAccessCourse(courseId, req.user);

        if (!allowed) {
            return res.status(403).json({
                message: "Bạn không có quyền xem tài liệu"
            });
        }

        const materials = await Material.find({ course: courseId })
            .populate("teacher", "fullName email")
            .sort({ createdAt: -1 });

        res.json(materials);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy tài liệu",
            error: error.message
        });
    }
};

// Teacher xóa tài liệu
const deleteMaterial = async (req, res) => {
    try {
        const material = await Material.findOneAndDelete({
            _id: req.params.id,
            teacher: req.user.id
        });

        if (!material) {
            return res.status(404).json({
                message: "Không tìm thấy tài liệu hoặc bạn không có quyền"
            });
        }

        res.json({ message: "Xóa tài liệu thành công" });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi xóa tài liệu",
            error: error.message
        });
    }
};

module.exports = {
    createMaterial,
    getMaterials,
    deleteMaterial
};
