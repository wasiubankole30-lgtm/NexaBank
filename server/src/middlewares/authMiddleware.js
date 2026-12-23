const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");

// Checks the token, loads the user fresh from the database, and blocks deactivated users
const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Not authenticated. Please log in.");
  }

  const token = header.split(" ")[1];

  // Throws if the token is invalid or expired; the error handler turns that into a 401
  const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });

  const user = await User.findById(decoded.id);

  if (!user) {
    throw new ApiError(401, "The user for this token no longer exists");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Please contact support.");
  }

  req.user = user;
  next();
};

// Allows only the listed roles. Always use it AFTER protect.
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, "You do not have permission to perform this action"));
  }
  next();
};

module.exports = { protect, authorizeRoles };