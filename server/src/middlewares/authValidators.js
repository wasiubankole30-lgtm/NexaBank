const { body } = require("express-validator");

const registerRules = [
  body("firstName")
    .isString().withMessage("First name must be text").bail()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage("First name must be 2 to 50 characters"),

  body("lastName")
    .isString().withMessage("Last name must be text").bail()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage("Last name must be 2 to 50 characters"),

  body("email")
    .isString().withMessage("Email must be text").bail()
    .trim()
    .isEmail().withMessage("Please provide a valid email address")
    .isLength({ max: 254 }).withMessage("Email is too long"),

  body("password")
    .isString().withMessage("Password must be text").bail()
    .isLength({ min: 8, max: 72 }).withMessage("Password must be 8 to 72 characters")
    .matches(/[A-Za-z]/).withMessage("Password must contain a letter")
    .matches(/\d/).withMessage("Password must contain a number"),
];

const loginRules = [
  body("email")
    .isString().withMessage("Email must be text").bail()
    .trim()
    .isEmail().withMessage("Please provide a valid email address"),

  body("password")
    .isString().withMessage("Password must be text").bail()
    .notEmpty().withMessage("Password is required"),
];

module.exports = { registerRules, loginRules };