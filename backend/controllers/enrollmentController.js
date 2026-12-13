
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Student đăng ký khóa học
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                message: "Vui lòng cung cấp mã khóa học"
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            status: "published"
        });

        if (!course) {
            return res.status(404).json({
                message: "Không tìm thấy khóa học hoặc khóa học chưa được xuất bản"
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                message: "Bạn đã đăng ký khóa học này"
            });
        }

        const enrollment = await Enrollment.create({
            student: req.user.id,
            course: courseId
        });

        res.status(201).json({
            message: "Đăng ký khóa học thành công",
            enrollment
        });

    } catch (error) {
        res.status(500).json({
            message: "Lỗi đăng ký khóa học",
            error: error.message
        });
    }
};

// Student xem các khóa học đã đăng ký
const getMyEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id
        })
            .populate("course")
            .sort({ enrolledAt: -1 });

        res.json(enrollments);

    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách khóa học",
            error: error.message
        });
    }
};

module.exports = {
    enrollCourse,
    getMyEnrollments
};
