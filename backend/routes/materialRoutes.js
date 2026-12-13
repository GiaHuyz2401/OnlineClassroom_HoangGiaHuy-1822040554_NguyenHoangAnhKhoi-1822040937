
const express = require("express");
const router = express.Router();

const {
    createMaterial,
    getMaterials,
    deleteMaterial
} = require("../controllers/materialController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, authorize("teacher"), createMaterial);
router.get("/course/:courseId", protect, getMaterials);
router.delete("/:id", protect, authorize("teacher"), deleteMaterial);

module.exports = router;
