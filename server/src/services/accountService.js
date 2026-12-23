const Account = require("../models/Account");
const ApiError = require("../utils/ApiError");

const getAccountByUserId = async (userId) => {
  const account = await Account.findOne({ user: userId });

  if (!account) {
    throw new ApiError(404, "No account found for this user");
  }

  return account;
};

// Confirms a recipient exists and is active; reveals only name and number
const lookupRecipient = async (accountNumber) => {
  const account = await Account.findOne({ accountNumber }).populate(
    "user",
    "firstName lastName isActive"
  );

  if (!account || !account.user || !account.user.isActive) {
    throw new ApiError(404, "Account not found");
  }

  return {
    accountNumber: account.accountNumber,
    accountName: `${account.user.firstName} ${account.user.lastName}`,
  };
};

module.exports = { getAccountByUserId, lookupRecipient };