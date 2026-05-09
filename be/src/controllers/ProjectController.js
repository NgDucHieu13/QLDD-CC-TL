const ProjectService = require("../services/ProjectService"); 

// GET ALL
exports.getAll = async (req, res) => {
    try {
        let data;
        if (req.user && req.user.role === 'PM') {
            data = await ProjectService.getMyProjects(req.user.id);
        } else if (req.user && req.user.role === 'Employee') {
            data = await ProjectService.getAssignedProjects(req.user.id);
        } else {
            data = await ProjectService.getAllProjects();
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//get pm pj
exports.getMyProjects = async (req, res) => {
    try {
        const pmId = req.params.pmId; // Lấy pmId từ URL để test
        const data = await ProjectService.getMyProjects(pmId);
        
        if (data.length === 0) {
            return res.status(200).json({ message: "PM này chưa quản lý dự án nào." });
        }
        
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET BY ID
exports.getById = async (req, res) => {
    try {
        const data = await ProjectService.getProjectById(req.params.id);
        if (!data) return res.status(404).json({ message: "Không tìm thấy dự án" });
        if (req.user && req.user.role === 'PM' && data.pm_id !== req.user.id) {
            return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem dự án của mình." });
        }
        if (req.user && req.user.role === 'Employee') {
            const assignedProjects = await ProjectService.getAssignedProjects(req.user.id);
            const isAssigned = assignedProjects.some(p => p.project_id === data.project_id);
            if (!isAssigned) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xem dự án mình được phân công." });
            }
        }
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE
exports.create = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            return res.status(403).json({ message: "Nhân viên không có quyền tạo dự án." });
        }
        if (req.user && req.user.role === 'PM') {
            req.body.pm_id = req.user.id;
        }
        await ProjectService.createProject(req.body);
        res.json({ message: "Created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE
exports.update = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            return res.status(403).json({ message: "Nhân viên không có quyền sửa dự án." });
        }
        if (req.user && req.user.role === 'PM') {
            const project = await ProjectService.getProjectById(req.params.id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể sửa dự án của mình." });
            }
        }
        await ProjectService.updateProject(req.params.id, req.body);
        res.json({ message: "Updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE
exports.delete = async (req, res) => {
    try {
        if (req.user && req.user.role === 'Employee') {
            return res.status(403).json({ message: "Nhân viên không có quyền xóa dự án." });
        }
        if (req.user && req.user.role === 'PM') {
            const project = await ProjectService.getProjectById(req.params.id);
            if (!project || project.pm_id !== req.user.id) {
                return res.status(403).json({ message: "Quyền truy cập bị từ chối. Bạn chỉ có thể xóa dự án của mình." });
            }
        }
        await ProjectService.deleteProject(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};