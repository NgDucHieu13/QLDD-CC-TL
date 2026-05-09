const express = require("express");
const router = express.Router();
const AccountController = require("../controllers/AccountController");
const { verifyToken } = require("../config/authMiddleware");

router.get("/", verifyToken, AccountController.getAll);
router.get("/me", verifyToken, AccountController.getMe);
router.post("/", verifyToken, AccountController.create);
router.put("/:id", verifyToken, AccountController.update);
router.delete("/:id", verifyToken, AccountController.delete);

module.exports = router;
