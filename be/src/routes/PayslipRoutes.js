const express = require("express");
const router = express.Router();
const PayslipController = require("../controllers/PayslipController");
const { verifyToken, isAdmin } = require("../config/authMiddleware");

// All users can view their payslips
router.get("/", verifyToken, PayslipController.getAll);
router.get("/my", verifyToken, PayslipController.getMy);
router.get("/:id", verifyToken, PayslipController.getById);

// Only Admin can create/update/delete payslips
router.post("/", verifyToken, isAdmin, PayslipController.create);
router.put("/:id", verifyToken, isAdmin, PayslipController.update);
router.delete("/:id", verifyToken, isAdmin, PayslipController.delete);

module.exports = router;
