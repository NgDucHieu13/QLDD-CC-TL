const userService = require("../services/userService");

// GET ALL
exports.getAll = async (req, res) => {
    const data = await userService.getAllUsers();
    res.json(data);
};

// GET AVAILABLE USERS
exports.getAvailable = async (req, res) => {
    try {
        const data = await userService.getAvailableUsers();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET BY ID
exports.getById = async (req, res) => {
    const data = await userService.getUserById(req.params.id);
    res.json(data);
};

// CREATE
exports.create = async (req, res) => {
    try {
        const { id_user, full_name, email, phone } = req.body;
        if (!id_user || !full_name || !email || !phone) {
            return res.status(400).json({ message: "Vui lòng nhập đầy đủ ID, họ tên, email và số điện thoại." });
        }

        const data = await userService.createUser(req.body);
        res.status(201).json({ message: "Created successfully", user: data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE
exports.update = async (req, res) => {
    try {
        await userService.updateUser(req.params.id, req.body);
        res.json({ message: "Updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE
exports.delete = async (req, res) => {
    try {
        await userService.deleteUser(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// GET ACCOUNT BY USER ID
exports.getAccountByUserId = async (req, res) => {
    try {
        const data = await userService.getAccountByUserId(req.params.id);
        if (!data) {
            return res.status(404).json({ message: "Không tìm thấy tài khoản cho nhân viên này." });
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};