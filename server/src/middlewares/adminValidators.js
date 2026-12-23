const { body, param } = require("express-validator");

const userIdRule = [param("id").isMongoId().withMessage("Invalid user id")];

const statusRules = [
  param("id").isMongoId().withMessage("Invalid user id"),
  body("isActive")
    .custom((value) => typeof value === "boolean")
    .withMessage("isActive must be true or false"),
];

module.exports = { userIdRule, statusRules };