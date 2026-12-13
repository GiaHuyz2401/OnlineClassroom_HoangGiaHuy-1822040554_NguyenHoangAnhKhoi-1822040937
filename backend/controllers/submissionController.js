
const AssignmentSubmission = require("../models/AssignmentSubmission");
const Assignment = require("../models/Assignment");
const Enrollment = require("../models/Enrollment");

// Student nộp bài
const submitAssignment = async (req, res) => {
    try {
        const { fileUrl } = req.body;
        const { assignmentId } = req.params;

        if (!fileUrl) {
            return res.status(400).json({
                message: "Vui lòng cung cấp đường dẫn bài làm"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Không tìm thấy bài tập"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: assignment.course,
            status: "enrolled"
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "Bạn chưa đăng ký khóa học này"
            });
        }

        if (new Date() > new Date(assignment.dueDate)) {
            return res.status(400).json({
                message: "Đã quá hạn nộp bài"
            });
        }

        const existingSubmission = await AssignmentSubmission.findOne({
            assignment: assignmentId,
            student: req.user.id
        });

        if (existingSubmission) {
            if (existingSubmission.status === "graded") {
                return res.status(400).json({
                    message: "Bài làm đã được chấm điểm, không thể nộp lại"
                });
            }

            existingSubmission.fileUrl = fileUrl;
            existingSubmission.submittedAt = new Date();

            await existingSubmission.save();

            return res.json({
                message: "Cập nhật bài nộp thành công",
                submission: existingSubmission
            });
        }

        const submission = await AssignmentSubmission.create({
            assignment: assignmentId,
            student: req.user.id,
            fileUrl,
            submittedAt: new Date()
        });

        res.status(201).json({
            message: "Nộp bài tập thành công",
            submission
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi nộp bài",
            error: error.message
        });
    }
};

// Teacher xem danh sách bài nộp
const getSubmissions = async (req, res) => {
    try {
        const assignment = await Assignment.findById(
            req.params.assignmentId
        );

        if (!assignment) {
            return res.status(404).json({
                message: "Không tìm thấy bài tập"
            });
        }

        if (assignment.teacher.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Bạn không có quyền xem bài nộp"
            });
        }

        const submissions = await AssignmentSubmission.find({
            assignment: assignment._id
        })
            .populate("student", "fullName email")
            .populate("assignment", "title maxScore dueDate")
            .sort({ submittedAt: -1 });

        res.json(submissions);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách bài nộp",
            error: error.message
        });
    }
};

// Teacher chấm điểm bài nộp
const gradeSubmission = async (req, res) => {
    try {
        const { score, feedback } = req.body;

        if (score === undefined || score === null || score === "") {
            return res.status(400).json({
                message: "Vui lòng nhập điểm"
            });
        }

        const numericScore = Number(score);

        if (!Number.isFinite(numericScore) || numericScore < 0) {
            return res.status(400).json({
                message: "Điểm không hợp lệ"
            });
        }

        const submission = await AssignmentSubmission.findById(
            req.params.id
        );

        if (!submission) {
            return res.status(404).json({
                message: "Không tìm thấy bài nộp"
            });
        }

        const assignment = await Assignment.findById(
            submission.assignment
        );

        if (!assignment || assignment.teacher.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Bạn không có quyền chấm bài này"
            });
        }

        if (numericScore > assignment.maxScore) {
            return res.status(400).json({
                message: `Điểm tối đa là ${assignment.maxScore}`
            });
        }

        submission.score = numericScore;
        submission.feedback = feedback || "";
        submission.status = "graded";

        await submission.save();

        res.json({
            message: "Chấm điểm thành công",
            submission
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi chấm điểm",
            error: error.message
        });
    }
};

// Student xem điểm và nhận xét của mình
const getMySubmissions = async (req, res) => {
    try {
        const submissions = await AssignmentSubmission.find({
            student: req.user.id
        })
            .populate("assignment", "title maxScore dueDate")
            .sort({ submittedAt: -1 });

        res.json(submissions);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy kết quả bài tập",
            error: error.message
        });
    }
};

module.exports = {
    submitAssignment,
    getSubmissions,
    gradeSubmission,
    getMySubmissions
};
