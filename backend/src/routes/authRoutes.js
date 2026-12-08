const express = require("express");
const router = express.Router();

const { login, logout, getMe } = require("../controllers/authController");

const { protegerRoute } = require("../middlewares/authMiddleware");

router.post("/login", login);

router.post("/logout", logout);

router.get("/me", protegerRoute, getMe);

module.exports = router;
