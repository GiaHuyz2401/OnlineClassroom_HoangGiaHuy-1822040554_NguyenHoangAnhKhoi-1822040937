
const User = require("../models/User");

// Admin xem danh sách tài khoản
const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.json(users);
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách tài khoản",
            error: error.message
        });
    }
};

// Admin khóa tài khoản
const lockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "Không tìm thấy tài khoản"
            });
        }

        if (user.role === "admin") {
            return res.status(400).json({
                message: "Không thể khóa tài khoản Admin"
            });
        }

        user.isActive = false;
        await user.save();

        res.json({
            message: "Khóa tài khoản thành công"
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi khóa tài khoản",
            error: error.message
        });
    }
};

// Admin mở khóa tài khoản
const unlockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "Không tìm thấy tài khoản"
            });
        }

        user.isActive = true;
        await user.save();

        res.json({
            message: "Mở khóa tài khoản thành công"
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi mở khóa tài khoản",
            error: error.message
        });
    }
};

module.exports = {
    getUsers,
    lockUser,
    unlockUser
};
