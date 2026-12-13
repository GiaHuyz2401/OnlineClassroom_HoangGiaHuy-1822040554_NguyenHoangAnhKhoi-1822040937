
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Teacher tạo bài tập
const createAssignment = async (req, res) => {
    try {
        const {
            title,
            description,
            course,
            dueDate,
            maxScore
        } = req.body;

        if (!title || !description || !course || !dueDate) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin bài tập"
            });
        }

        if (isNaN(Date.parse(dueDate)) || new Date(dueDate) <= new Date()) {
            return res.status(400).json({
                message: "Hạn nộp bài phải là ngày hợp lệ trong tương lai"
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

        const assignment = await Assignment.create({
            title,
            description,
            course,
            teacher: req.user.id,
            dueDate,
            maxScore: maxScore ?? 10
        });

        res.status(201).json({
            message: "Tạo bài tập thành công",
            assignment
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi tạo bài tập",
            error: error.message
        });
    }
};

// Xem bài tập trong khóa học
const getAssignments = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Không tìm thấy khóa học"
            });
        }

        let allowed = course.teacher.toString() === req.user.id;

        if (req.user.role === "student") {
            const enrollment = await Enrollment.findOne({
                student: req.user.id,
                course: courseId,
                status: "enrolled"
            });

            allowed = !!enrollment;
        }

        if (!allowed) {
            return res.status(403).json({
                message: "Bạn không có quyền xem bài tập"
            });
        }

        const assignments = await Assignment.find({
            course: courseId
        }).sort({ dueDate: 1 });

        res.json(assignments);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách bài tập",
            error: error.message
        });
    }
};

module.exports = {
    createAssignment,
    getAssignments
};
