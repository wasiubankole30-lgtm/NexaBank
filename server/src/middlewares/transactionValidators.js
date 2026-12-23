const { body, param, query } = require("express-validator");
const { MIN_AMOUNT_KOBO, MIN_DEPOSIT_KOBO, MAX_AMOUNT_KOBO } = require("../utils/money");

// Amount must be a real JSON number, a whole number of kobo, within limits
const amountRule = (min) =>
  body("amount")
    .custom((value) => typeof value === "number" && Number.isSafeInteger(value))
    .withMessage("Amount must be a whole number of kobo")
    .bail()
    .custom((value) => value >= min && value <= MAX_AMOUNT_KOBO)
    .withMessage(`Amount must be between ${min} and ${MAX_AMOUNT_KOBO} kobo`);

const descriptionRule = body("description")
  .optional({ nullable: true })
  .isString().withMessage("Description must be text").bail()
  .trim()
  .isLength({ max: 100 }).withMessage("Description must be at most 100 characters");

const withdrawRules = [amountRule(MIN_AMOUNT_KOBO), descriptionRule];

const depositRules = [amountRule(MIN_DEPOSIT_KOBO), descriptionRule];

const transferRules = [
  body("toAccountNumber")
    .isString().withMessage("Recipient account number must be text").bail()
    .matches(/^\d{10}$/).withMessage("Recipient account number must be exactly 10 digits"),
  amountRule(MIN_AMOUNT_KOBO),
  descriptionRule,
];

const listRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive whole number"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
];

const transactionIdRule = [param("id").isMongoId().withMessage("Invalid transaction id")];

module.exports = { withdrawRules, depositRules, transferRules, listRules, transactionIdRule };