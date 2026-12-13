
const express = require("express");
const router = express.Router();

const {
    enrollCourse,
    getMyEnrollments
} = require("../controllers/enrollmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Student đăng ký khóa học
router.post("/", protect, authorize("student"), enrollCourse);

// Student xem khóa học đã đăng ký
router.get("/my-enrollments", protect, authorize("student"), getMyEnrollments);

module.exports = router;

