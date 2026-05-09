const PayrollPolicyService = require("../services/PayrollPolicyService");

exports.getAll = async (req, res) => {
    try {
        const data = await PayrollPolicyService.getAllPolicies();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await PayrollPolicyService.getPolicyById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy chính sách này" });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        await PayrollPolicyService.createPolicy(req.body);
        res.json({ message: "Payroll Policy created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        await PayrollPolicyService.updatePolicy(req.params.id, req.body);
        res.json({ message: "Payroll Policy updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await PayrollPolicyService.deletePolicy(req.params.id);
        res.json({ message: "Payroll Policy deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};