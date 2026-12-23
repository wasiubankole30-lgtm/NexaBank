const { param } = require("express-validator");

const lookupRules = [
  param("accountNumber")
    .matches(/^\d{10}$/)
    .withMessage("Account number must be exactly 10 digits"),
];

module.exports = { lookupRules };