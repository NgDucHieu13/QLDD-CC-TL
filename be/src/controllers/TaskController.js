const TaskService = require("../services/TaskService");
const ProjectService = require("../services/ProjectService");

exports.getAll = async (req, res) => {
    try {
        let data;
        if (req.user && req.user.role === 'Employee') {
            data = await TaskService.getAssignedTasks(req.user.id);
        } else if (req.user && req.user.role === 'PM') {
            data = await TaskService.getTasksByPm(req.user.id);
        } else {
            data = await TaskService.getAllTasks();
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const data = await TaskService.getTaskById(req.params.id);
        if (!data) return res.status(404).json({ message: "Task không tồn tại" });
        if (req.user && req.user.role === 'PM') {
            const project = await ProjectService.getProjectById(data.project_id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem task của dự án mình quản lý." });
            }
        }
        if (req.user && req.user.role === 'Employee') {
            const assignedTasks = await TaskService.getAssignedTasks(req.user.id);
            const isAssigned = assignedTasks.some(t => t.task_id === data.task_id);
            if (!isAssigned) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem task mình được phân công." });
            }
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getByProject = async (req, res) => {
    try {
        const project = await ProjectService.getProjectById(req.params.projectId);
        if (!project) return res.status(404).json({ message: "Không tìm thấy dự án" });
        if (req.user && req.user.role === 'PM' && project.pm_id !== req.user.id) {
            return res.status(403).json({ message: "Quyền truy cập bị từ chối. PM chỉ có thể xem task thuộc dự án mình tham gia." });
        }
        if (req.user && req.user.role === 'Employee') {
            const assignedProjects = await ProjectService.getAssignedProjects(req.user.id);
            const isAssigned = assignedProjects.some(p => p.project_id === project.project_id);
            if (!isAssigned) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem task thuộc dự án mình được phân công." });
            }
        }
        const data = await TaskService.getTasksByProject(req.params.projectId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            return res.status(403).json({ message: "Nhân viên không có quyền tạo task." });
        }
        const { project_id } = req.body;
        if (req.user && req.user.role === 'PM') {
            const project = await ProjectService.getProjectById(project_id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. PM chỉ có thể tạo task cho dự án của mình!" });
            }
        }
        await TaskService.createTask(req.body);
        res.json({ message: "Task created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const task = await TaskService.getTaskById(req.params.id);
        if (!task) return res.status(404).json({ message: "Task không tồn tại" });

        if (req.user && req.user.role === 'Employee') {
            const assignedTasks = await TaskService.getAssignedTasks(req.user.id);
            const isAssigned = assignedTasks.some(t => t.task_id === task.task_id);
            if (!isAssigned) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn không được phân công vào task này." });
            }
            
            // Only override status
            const updatedTaskData = {
                ...task,
                status: req.body.status !== undefined ? req.body.status : task.status
            };
            await TaskService.updateTask(req.params.id, updatedTaskData);
            return res.json({ message: "Task status updated successfully" });
        }
        
        if (req.user && req.user.role === 'PM') {
            const project = await ProjectService.getProjectById(task.project_id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể sửa task của dự án mình quản lý." });
            }
            if (req.body.project_id && req.body.project_id !== task.project_id) {
                const newProject = await ProjectService.getProjectById(req.body.project_id);
                if (!newProject || newProject.pm_id !== req.user.id) {
                    return res.status(403).json({ message: "Bạn không thể chuyển task sang dự án của người khác." });
                }
            }
        }
        await TaskService.updateTask(req.params.id, req.body);
        res.json({ message: "Task updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            return res.status(403).json({ message: "Nhân viên không có quyền xóa task." });
        }
        if (req.user && req.user.role === 'PM') {
            const task = await TaskService.getTaskById(req.params.id);
            if (!task) return res.status(404).json({ message: "Task không tồn tại" });
            const project = await ProjectService.getProjectById(task.project_id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xóa task của dự án mình quản lý." });
            }
        }
        await TaskService.deleteTask(req.params.id);
        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};