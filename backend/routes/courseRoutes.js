const express = require("express");
const router = express.Router();

const {
    getCourses,
    getMyCourses,
    createCourse,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Xem danh sách khóa học đã xuất bản
router.get("/", getCourses);

// Giảng viên xem khóa học của mình
router.get(
    "/my-courses",
    protect,
    authorize("teacher"),
    getMyCourses
);

// Giảng viên tạo khóa học
router.post(
    "/",
    protect,
    authorize("teacher"),
    createCourse
);

// Giảng viên cập nhật khóa học
router.put(
    "/:id",
    protect,
    authorize("teacher"),
    updateCourse
);

// Giảng viên xóa khóa học
router.delete(
    "/:id",
    protect,
    authorize("teacher"),
    deleteCourse
);

module.exports = router;
