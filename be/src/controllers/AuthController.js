const AuthService = require("../services/AuthService");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
    console.log("Dữ liệu nhận được:", req.body);
    try {
        const { username, password } = req.body;

        // 1. Kiểm tra đầu vào (Validation)
        if (!username || !password) {
            return res.status(400).json({ message: "Vui lòng nhập đầy đủ tài khoản và mật khẩu!" });
        }

        // 2. Tìm user trong DB
        const user = await AuthService.findUserByCredentials(username, password);

        if (!user) {
            return res.status(401).json({ message: "Tài khoản hoặc mật khẩu không chính xác!" });
        }

        // 3. Kiểm tra JWT_SECRET trong .env
        if (!process.env.JWT_SECRET) {
            console.error("❌ LỖI: Chưa cấu hình JWT_SECRET trong file .env");
            return res.status(500).json({ message: "Lỗi cấu hình server!" });
        }

        // 4. Ký Token (Payload chứa ID và Role)
        const token = jwt.sign(
            { 
                id: user.id_user, 
                role: user.role 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: "24h" } // Hết hạn sau 24 giờ
        );

        // 5. Trả về kết quả cho Client
        res.status(200).json({
            message: "Đăng nhập thành công!",
            token: token,
            user: {
                id: user.id_user,
                username: user.username,
                fullName: user.full_name,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};