const express = require("express");
const { register, login, getMe, googleLogin } = require("../controllers/authController");
const { registerRules, loginRules } = require("../middlewares/authValidators");
const validate = require("../middlewares/validate");
const { loginLimiter } = require("../middlewares/rateLimiter");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/register", registerRules, validate, register);
router.post("/login", loginLimiter, loginRules, validate, login);
router.get("/me", protect, getMe);
router.post("/google", loginLimiter, googleLogin);

module.exports = router;