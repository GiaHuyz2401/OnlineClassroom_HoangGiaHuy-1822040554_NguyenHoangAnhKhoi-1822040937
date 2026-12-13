const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Kết nối MongoDB
connectDB();
// Kết nối các Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/enrollments", require("./routes/enrollmentRoutes"));
app.use("/api/materials", require("./routes/materialRoutes"));
app.use("/api/assignments", require("./routes/assignmentRoutes"));
app.use("/api/submissions", require("./routes/submissionRoutes"));

// Trang kiểm tra API
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Online Classroom API",
        status: "Server is running"
    });
});

// Kiểm tra trạng thái MongoDB
app.get("/api/health", (req, res) => {
    res.json({
        message: "Online Classroom API is working",
        database: mongoose.connection.readyState === 1
            ? "Connected"
            : "Disconnected"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});