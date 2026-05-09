const PayslipService = require("../services/PayslipService");

exports.getAll = async (req, res) => {
    try {
        let data;
        if (req.user && (req.user.role === 'Employee' || req.user.role === 'PM')) {
            // "Không được xem lương người khác" applies to Employee and PM
            data = await PayslipService.getMyPayslips(req.user.id);
        } else {
            // Admin
            data = await PayslipService.getAllPayslips();
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await PayslipService.getPayslipById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy phiếu lương" });
        if (req.user && req.user.role !== 'Admin' && data.id_user !== req.user.id) {
            return res.status(403).json({ message: "Bạn không được phép xem lương của người khác." });
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMy = async (req, res) => {
    try {
        const data = await PayslipService.getMyPayslips(req.user.id);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        await PayslipService.createPayslip(req.body);
        res.json({ message: "Created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        await PayslipService.updatePayslip(req.params.id, req.body);
        res.json({ message: "Updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await PayslipService.deletePayslip(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
