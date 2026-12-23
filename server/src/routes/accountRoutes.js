const express = require("express");
const { getMyAccount, lookupAccount } = require("../controllers/accountController");
const { lookupRules } = require("../middlewares/accountValidators");
const validate = require("../middlewares/validate");
const { lookupLimiter } = require("../middlewares/rateLimiter");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/me", protect, getMyAccount);
router.get("/lookup/:accountNumber", protect, lookupLimiter, lookupRules, validate, lookupAccount);

module.exports = router;