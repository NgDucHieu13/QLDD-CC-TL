const PayrollRunService = require("../services/PayrollRunService");

exports.getAll = async (req, res) => {
    try {
        const data = await PayrollRunService.getAllPayrollRuns();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await PayrollRunService.getPayrollRunById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy đợt chốt lương" });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        await PayrollRunService.createPayrollRun(req.body);
        res.json({ message: "Created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        await PayrollRunService.updatePayrollRun(req.params.id, req.body);
        res.json({ message: "Updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await PayrollRunService.deletePayrollRun(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
