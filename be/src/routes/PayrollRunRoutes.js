const express = require("express");
const router = express.Router();
const PayrollRunController = require("../controllers/PayrollRunController");
const { verifyToken, isAdmin } = require("../config/authMiddleware");

// Only Admin should manage Payroll Runs
router.get("/", verifyToken, isAdmin, PayrollRunController.getAll);
router.get("/:id", verifyToken, isAdmin, PayrollRunController.getById);
router.post("/", verifyToken, isAdmin, PayrollRunController.create);
router.put("/:id", verifyToken, isAdmin, PayrollRunController.update);
router.delete("/:id", verifyToken, isAdmin, PayrollRunController.delete);

module.exports = router;
