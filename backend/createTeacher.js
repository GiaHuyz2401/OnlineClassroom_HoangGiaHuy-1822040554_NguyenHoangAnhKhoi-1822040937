require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");

const createTeacher = async () => {
    try {
        await connectDB();

        const existingTeacher = await User.findOne({
            email: "teacher@onlineclassroom.com"
        });

        if (existingTeacher) {
            console.log("Tài khoản Teacher đã tồn tại!");
            process.exit(0);
        }

        const teacher = await User.create({
            fullName: "Teacher Test",
            email: "teacher@onlineclassroom.com",
            password: "Teacher@123",
            role: "teacher"
        });

        console.log("Tạo Teacher thành công!");
        console.log("Email:", teacher.email);

        process.exit(0);
    } catch (error) {
        console.error("Lỗi:", error.message);
        process.exit(1);
    }
};

createTeacher();