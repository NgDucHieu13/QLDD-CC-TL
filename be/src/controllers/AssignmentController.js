const AssignmentService = require("../services/AssignmentService");
const TaskService = require("../services/TaskService");
const ProjectService = require("../services/ProjectService");

exports.getAll = async (req, res) => {
    try {
        const data = req.user && req.user.role === 'PM'
            ? await AssignmentService.getAssignmentsByPm(req.user.id)
            : await AssignmentService.getAllAssignments();
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await AssignmentService.getAssignmentById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy bản ghi phân công" });
        if (req.user && req.user.role === 'PM') {
            const task = await TaskService.getTaskById(data.task_id);
            if (task) {
                const project = await ProjectService.getProjectById(task.project_id);
                if (!project || project.pm_id !== req.user.id) {
                    return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem phân công của dự án mình quản lý." });
                }
            }
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        const { id_user, task_id } = req.body;
        
        if (req.user) {
            const activeAssignments = await AssignmentService.checkUserActiveAssignment(id_user);
            
            if (req.user.role === 'PM') {
                const task = await TaskService.getTaskById(task_id);
                if (!task) return res.status(404).json({ message: "Task không tồn tại" });
                const project = await ProjectService.getProjectById(task.project_id);
                if (!project || project.pm_id !== req.user.id) {
                    return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể phân công nhân viên cho task thuộc dự án của mình!" });
                }

                if (activeAssignments.length > 0) {
                    return res.status(403).json({ message: "Nhân viên này đang có việc. PM chỉ được phân công nhân viên đang trống lịch!" });
                }
            } else if (req.user.role === 'Admin') {
                if (activeAssignments.length > 0) {
                    await AssignmentService.endActiveAssignments(id_user);
                }
            }
        }

        await AssignmentService.createAssignment(req.body);
        res.json({ message: "Assignment created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        if (req.user && req.user.role === 'PM') {
            const assignment = await AssignmentService.getAssignmentById(req.params.id);
            if (!assignment) return res.status(404).json({ message: "Không tìm thấy bản ghi phân công" });
            const task = await TaskService.getTaskById(assignment.task_id);
            if (task) {
                const project = await ProjectService.getProjectById(task.project_id);
                if (!project || project.pm_id !== req.user.id) {
                    return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể sửa phân công của dự án mình quản lý." });
                }
            }
            if (req.body.task_id && req.body.task_id !== assignment.task_id) {
                const newTask = await TaskService.getTaskById(req.body.task_id);
                if (newTask) {
                    const newProject = await ProjectService.getProjectById(newTask.project_id);
                    if (!newProject || newProject.pm_id !== req.user.id) {
                        return res.status(403).json({ message: "Bạn không thể chuyển phân công sang task của dự án khác." });
                    }
                }
            }
        }
        await AssignmentService.updateAssignment(req.params.id, req.body);
        res.json({ message: "Assignment updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        if (req.user && req.user.role === 'PM') {
            const assignment = await AssignmentService.getAssignmentById(req.params.id);
            if (!assignment) return res.status(404).json({ message: "Không tìm thấy bản ghi phân công" });
            const task = await TaskService.getTaskById(assignment.task_id);
            if (task) {
                const project = await ProjectService.getProjectById(task.project_id);
                if (!project || project.pm_id !== req.user.id) {
                    return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xóa phân công của dự án mình quản lý." });
                }
            }
        }
        await AssignmentService.deleteAssignment(req.params.id);
        res.json({ message: "Assignment deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};