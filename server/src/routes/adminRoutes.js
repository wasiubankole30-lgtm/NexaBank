const express = require("express");
const controller = require("../controllers/adminController");
const { listRules } = require("../middlewares/transactionValidators");
const { userIdRule, statusRules } = require("../middlewares/adminValidators");
const validate = require("../middlewares/validate");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

// Every admin route: must be logged in AND have the admin role
router.use(protect, authorizeRoles("admin"));

router.get("/users", listRules, validate, controller.listUsers);
router.get("/users/:id", userIdRule, validate, controller.getUser);
router.patch("/users/:id/status", statusRules, validate, controller.setUserStatus);
router.get("/transactions", listRules, validate, controller.listTransactions);

module.exports = router;