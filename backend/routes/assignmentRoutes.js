
const express = require("express");
const router = express.Router();

const {
    createAssignment,
    getAssignments
} = require("../controllers/assignmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, authorize("teacher"), createAssignment);
router.get("/course/:courseId", protect, getAssignments);

module.exports = router;
