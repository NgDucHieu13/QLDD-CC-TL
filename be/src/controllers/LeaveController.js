const LeaveService = require("../services/LeaveService");

exports.getAll = async (req, res) => {
    try {
        let data;
        if (req.user && req.user.role === 'Employee') {
            data = await LeaveService.getMyLeaves(req.user.id);
        } else {
            data = await LeaveService.getAllLeaves();
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await LeaveService.getLeaveById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy đơn nghỉ phép" });
        if (req.user && req.user.role === 'Employee' && data.id_user !== req.user.id) {
            return res.status(403).json({ message: "Bạn chỉ có thể xem đơn nghỉ phép của chính mình." });
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMy = async (req, res) => {
    try {
        const data = await LeaveService.getMyLeaves(req.user.id);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            req.body.id_user = req.user.id;
        }
        await LeaveService.createLeave(req.body);
        res.json({ message: "Leave request created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            const leave = await LeaveService.getLeaveById(req.params.id);
            if (!leave || leave.id_user !== req.user.id) {
                return res.status(403).json({ message: "Bạn chỉ có thể sửa đơn nghỉ phép của chính mình." });
            }
            if (leave.status === 'Approved') {
                return res.status(403).json({ message: "Không thể sửa đơn nghỉ phép đã được duyệt." });
            }
            req.body.id_user = req.user.id;
        }
        await LeaveService.updateLeave(req.params.id, req.body);
        res.json({ message: "Leave request updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            const leave = await LeaveService.getLeaveById(req.params.id);
            if (!leave || leave.id_user !== req.user.id) {
                return res.status(403).json({ message: "Bạn chỉ có thể xóa đơn nghỉ phép của chính mình." });
            }
            if (leave.status === 'Approved') {
                return res.status(403).json({ message: "Không thể xóa đơn nghỉ phép đã được duyệt." });
            }
        }
        await LeaveService.deleteLeave(req.params.id);
        res.json({ message: "Leave request deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.approve = async (req, res) => {
    try {
        const leave = await LeaveService.getLeaveById(req.params.id);
        if (!leave) return res.status(404).json({ message: "Không tìm thấy đơn nghỉ phép" });

        if (req.user && req.user.role === 'PM') {
            const isUserInProject = await LeaveService.checkUserInPMProjects(leave.id_user, req.user.id);
            if (!isUserInProject) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Nhân viên này không làm việc trong dự án nào của bạn." });
            }
        }
        
        await LeaveService.approveLeave(req.params.id, req.user.id);
        res.json({ message: "Duyệt đơn nghỉ phép thành công" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};