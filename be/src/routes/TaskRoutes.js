const express = require("express");
const router = express.Router();
const TaskController = require("../controllers/TaskController");
const TaskService = require("../services/TaskService");
const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, TaskController.getAll);
router.get("/search/:keyword", verifyToken, async (req, res) => {
    try {
        const data = req.user && req.user.role === 'PM'
            ? await TaskService.searchTasksByPm(req.params.keyword, req.user.id)
            : await TaskService.searchTasks(req.params.keyword);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.get("/project/:projectId", verifyToken, TaskController.getByProject);
router.get("/:id", verifyToken, TaskController.getById);
router.post("/", verifyToken, TaskController.create);
router.put("/:id", verifyToken, TaskController.update);
router.delete("/:id", verifyToken, TaskController.delete);

module.exports = router;