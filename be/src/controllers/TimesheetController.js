const TimesheetService = require("../services/TimesheetService");
const TaskService = require("../services/TaskService");
const ProjectService = require("../services/ProjectService");

exports.getAll = async (req, res) => {
    try {
        let data;
        if (req.user && req.user.role === 'Admin') {
            data = await TimesheetService.getAllTimesheets();
        } else if (req.user && req.user.role === 'PM') {
            data = await TimesheetService.getTimesheetsByPm(req.user.id);
        } else if (req.user && req.user.role === 'Employee') {
            data = await TimesheetService.getMyTimesheets(req.user.id);
        } else {
            data = await TimesheetService.getAllTimesheets();
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await TimesheetService.getTimesheetById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy bản ghi chấm công" });
        if (req.user && req.user.role === 'Employee' && data.id_user !== req.user.id) {
            return res.status(403).json({ message: "Bạn chỉ có thể xem chấm công của chính mình." });
        }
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
        await TimesheetService.createTimesheet(req.body);
        res.json({ message: "Timesheet created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            const timesheet = await TimesheetService.getTimesheetById(req.params.id);
            if (!timesheet || timesheet.id_user !== req.user.id) {
                return res.status(403).json({ message: "Bạn chỉ có thể sửa chấm công của chính mình." });
            }
            if (timesheet.status === 'Approved') {
                return res.status(403).json({ message: "Không thể sửa chấm công đã được duyệt." });
            }
            req.body.id_user = req.user.id;
        }
        await TimesheetService.updateTimesheet(req.params.id, req.body);
        res.json({ message: "Timesheet updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            const timesheet = await TimesheetService.getTimesheetById(req.params.id);
            if (!timesheet || timesheet.id_user !== req.user.id) {
                return res.status(403).json({ message: "Bạn chỉ có thể xóa chấm công của chính mình." });
            }
            if (timesheet.status === 'Approved') {
                return res.status(403).json({ message: "Không thể xóa chấm công đã được duyệt." });
            }
        }
        await TimesheetService.deleteTimesheet(req.params.id);
        res.json({ message: "Timesheet deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.approve = async (req, res) => {
    try {
        const timesheet = await TimesheetService.getTimesheetById(req.params.id);
        if (!timesheet) return res.status(404).json({ message: "Không tìm thấy bản ghi chấm công" });

        if (req.user && req.user.role === 'PM') {
            const task = await TaskService.getTaskById(timesheet.task_id);
            if (!task) return res.status(404).json({ message: "Task không tồn tại" });
            const project = await ProjectService.getProjectById(task.project_id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể duyệt chấm công của dự án mình quản lý." });
            }
        } else if (req.user && req.user.role !== 'Admin') {
            return res.status(403).json({ message: "Không có quyền duyệt chấm công." });
        }
        
        await TimesheetService.approveTimesheet(req.params.id, req.user.id);
        res.json({ message: "Duyệt chấm công thành công" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};