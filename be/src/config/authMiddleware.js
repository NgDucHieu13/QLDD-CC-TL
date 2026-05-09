const jwt = require("jsonwebtoken");

// 1. Kiểm tra Token (Xác thực người dùng nói chung)
const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Lấy chuỗi sau chữ "Bearer"

    if (!token) {
        return res.status(403).json({ message: "Không tìm thấy Token. Truy cập bị từ chối!" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Lưu thông tin (id, role) vào request để dùng ở Controller
        next();
    } catch (err) {
        return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn!" });
    }
};

// 2. Kiểm tra quyền Admin (Chỉ cho phép Admin đi qua)
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === "Admin") {
        next();
    } else {
        return res.status(403).json({ message: "Quyền truy cập bị từ chối. Chỉ dành cho Admin!" });
    }
};

module.exports = { verifyToken, isAdmin };