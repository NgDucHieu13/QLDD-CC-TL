const express = require("express");
const router = express.Router();
const PayrollPolicyController = require("../controllers/PayrollPolicyController");

router.get("/", PayrollPolicyController.getAll);
router.get("/:id", PayrollPolicyController.getById);
router.post("/", PayrollPolicyController.create);
router.put("/:id", PayrollPolicyController.update);
router.delete("/:id", PayrollPolicyController.delete);

module.exports = router;   