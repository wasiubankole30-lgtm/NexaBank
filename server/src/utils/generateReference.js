const crypto = require("crypto");

// Returns a transaction reference, e.g. "TXN-LZ3K9F2A-1B2C3D4E"
const generateReference = () => {
  const time = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TXN-${time}-${random}`;
};

module.exports = generateReference;