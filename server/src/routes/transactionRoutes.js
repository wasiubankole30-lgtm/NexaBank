const express = require("express");
const controller = require("../controllers/transactionController");
const {
  withdrawRules,
  depositRules,
  transferRules,
  listRules,
  transactionIdRule,
} = require("../middlewares/transactionValidators");
const validate = require("../middlewares/validate");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// Every transaction route requires a logged-in, active user
router.use(protect);

router.post("/withdraw", withdrawRules, validate, controller.withdraw);
router.post("/deposit", depositRules, validate, controller.deposit);
router.post("/transfer", transferRules, validate, controller.transfer);
router.get("/", listRules, validate, controller.listTransactions);
router.get("/:id", transactionIdRule, validate, controller.getTransaction);

module.exports = router;