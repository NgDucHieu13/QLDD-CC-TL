const express = require("express");
const router = express.Router();
const ProjectController = require("../controllers/ProjectController");
const ProjectService = require("../services/ProjectService");
const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, ProjectController.getAll);
router.get("/:id", verifyToken, ProjectController.getById);
router.post("/", verifyToken, ProjectController.create);
router.put("/:id", verifyToken, ProjectController.update);
router.delete("/:id", verifyToken, ProjectController.delete);
router.get("/my-projects/:pmId", verifyToken, ProjectController.getMyProjects);

// Search Route y hệt style User của bạn
router.get("/search/:keyword", async (req, res) => {
    const data = await ProjectService.searchProjects(req.params.keyword);
    res.json(data);
});

module.exports = router;