
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        await connectDB();

        const existingAdmin = await User.findOne({
            email: process.env.ADMIN_EMAIL
        });

        if (existingAdmin) {
            console.log("Tài khoản Admin đã tồn tại!");
            process.exit(0);
        }

        const admin = await User.create({
            fullName: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            role: "admin"
        });

        console.log("Tạo Admin thành công!");
        console.log("Email:", admin.email);

        process.exit(0);
    } catch (error) {
        console.error("Lỗi:", error.message);
        process.exit(1);
    }
};

createAdmin();
