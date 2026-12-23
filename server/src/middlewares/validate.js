const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

// Runs after the validation rules and stops the request if any rule failed
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const message = errors
      .array({ onlyFirstError: true })
      .map((error) => error.msg)
      .join(", ");
    return next(new ApiError(400, message));
  }

  next();
};

module.exports = validate;