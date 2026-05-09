const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const userService = require("../services/userService");

router.get("/", userController.getAll);
router.get("/available", userController.getAvailable);
router.get("/search/:keyword", async (req, res) => {
    const data = await userService.searchUsers(req.params.keyword);
    res.json(data);
});
router.get("/:id/account", userController.getAccountByUserId);
router.get("/:id", userController.getById);
router.post("/", userController.create);
router.put("/:id", userController.update);
router.delete("/:id", userController.delete);

module.exports = router;