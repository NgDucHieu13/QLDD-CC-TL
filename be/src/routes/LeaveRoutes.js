const express = require("express");
const router = express.Router();
const LeaveController = require("../controllers/LeaveController");

const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, LeaveController.getAll);
router.get("/my", verifyToken, LeaveController.getMy);
router.get("/:id", verifyToken, LeaveController.getById);
router.post("/", verifyToken, LeaveController.create);
router.put("/:id", verifyToken, LeaveController.update);
router.delete("/:id", verifyToken, LeaveController.delete);
router.put("/:id/approve", verifyToken, LeaveController.approve);

module.exports = router;