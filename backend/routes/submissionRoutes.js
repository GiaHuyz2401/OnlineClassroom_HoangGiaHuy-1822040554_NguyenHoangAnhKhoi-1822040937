
const express = require("express");
const router = express.Router();

const {
    submitAssignment,
    getSubmissions,
    gradeSubmission,
    getMySubmissions
} = require("../controllers/submissionController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/:assignmentId", protect, authorize("student"), submitAssignment);

router.get("/my-submissions", protect, authorize("student"), getMySubmissions);

router.get(
    "/assignment/:assignmentId",
    protect,
    authorize("teacher"),
    getSubmissions
);

router.put(
    "/:id/grade",
    protect,
    authorize("teacher"),
    gradeSubmission
);

module.exports = router;
