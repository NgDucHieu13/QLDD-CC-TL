const express = require("express");
const router = express.Router();
const TimesheetController = require("../controllers/TimesheetController");

const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, TimesheetController.getAll);
router.get("/:id", verifyToken, TimesheetController.getById);
router.post("/", verifyToken, TimesheetController.create);
router.put("/:id", verifyToken, TimesheetController.update);
router.delete("/:id", verifyToken, TimesheetController.delete);
router.put("/:id/approve", verifyToken, TimesheetController.approve);

module.exports = router;