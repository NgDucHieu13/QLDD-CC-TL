const AccountService = require("../services/AccountService");

const denyPm = (req, res) => {
    if (req.user && req.user.role === "PM") {
        res.status(403).json({ message: "PM không có quyền thao tác tài khoản." });
        return true;
    }
    return false;
};

exports.getAll = async (req, res) => {
    try {
        if (denyPm(req, res)) return;
        if (req.user.role !== "Admin") {
            return res.status(403).json({ message: "Bạn không có quyền xem danh sách tài khoản." });
        }

        const data = await AccountService.getAllAccounts();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        if (denyPm(req, res)) return;

        const data = await AccountService.getAccountByUserId(req.user.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy tài khoản." });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        if (denyPm(req, res)) return;
        if (req.user.role !== "Admin") {
            return res.status(403).json({ message: "Bạn không có quyền tạo tài khoản." });
        }

        const { id_user, username, password, role } = req.body;
        if (!id_user || !username || !password || !role) {
            return res.status(400).json({ message: "Vui lòng nhập đầy đủ ID nhân viên, username, password và role." });
        }

        const data = await AccountService.createAccount(req.body);
        res.status(201).json({ message: "Created successfully", account: data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        if (denyPm(req, res)) return;

        const targetUserId = Number(req.params.id);
        const isAdmin = req.user.role === "Admin";
        const isOwnEmployee = req.user.role === "Employee" && req.user.id === targetUserId;

        if (!isAdmin && !isOwnEmployee) {
            return res.status(403).json({ message: "Bạn chỉ có thể sửa tài khoản của mình." });
        }

        if (!req.body.username) {
            return res.status(400).json({ message: "Vui lòng nhập username." });
        }

        const data = isAdmin
            ? await AccountService.updateAccount(targetUserId, req.body)
            : await AccountService.updateOwnAccount(targetUserId, req.body);

        res.json({ message: "Updated successfully", account: data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        if (denyPm(req, res)) return;
        if (req.user.role !== "Admin") {
            return res.status(403).json({ message: "Bạn không có quyền xóa tài khoản." });
        }

        await AccountService.deleteAccount(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
