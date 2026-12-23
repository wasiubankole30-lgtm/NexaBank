const crypto = require("crypto");

// Returns a random 10-digit string, e.g. "0482917365"
const generateAccountNumber = () =>
  String(crypto.randomInt(0, 10_000_000_000)).padStart(10, "0");

module.exports = generateAccountNumber;