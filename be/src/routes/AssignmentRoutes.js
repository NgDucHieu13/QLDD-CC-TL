const express = require("express");
const router = express.Router();
const AssignmentController = require("../controllers/AssignmentController");
const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, AssignmentController.getAll);
router.get("/:id", verifyToken, AssignmentController.getById);
router.post("/", verifyToken, AssignmentController.create);
router.put("/:id", verifyToken, AssignmentController.update);
router.delete("/:id", verifyToken, AssignmentController.delete);

module.exports = router;