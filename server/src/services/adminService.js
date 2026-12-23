const User = require("../models/User");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const { TX_POPULATE, shapeTransaction } = require("../utils/shapeTransaction");

const accountView = (account) =>
  account
    ? {
        accountNumber: account.accountNumber,
        balance: account.balance,
        currency: account.currency,
      }
    : null;

const listUsers = async (page, limit) => {
  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(),
  ]);

  const accounts = await Account.find({ user: { $in: users.map((u) => u._id) } });
  const accountByUser = new Map(accounts.map((a) => [a.user.toString(), a]));

  return {
    users: users.map((u) => ({
      ...u.toJSON(),
      account: accountView(accountByUser.get(u._id.toString())),
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const getUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const account = await Account.findOne({ user: user._id });
  return { ...user.toJSON(), account: accountView(account) };
};

// The ONLY thing an admin can change is isActive. Balances are never touched here.
const setUserStatus = async (adminId, targetId, isActive) => {
  if (adminId.toString() === targetId) {
    throw new ApiError(400, "You cannot change your own account status");
  }

  const user = await User.findById(targetId);
  if (!user) throw new ApiError(404, "User not found");

  if (user.role === "admin") {
    throw new ApiError(403, "Admin accounts cannot be activated or deactivated here");
  }

  user.isActive = isActive;
  await user.save();

  return user.toJSON();
};

const listAllTransactions = async (page, limit) => {
  const [transactions, total] = await Promise.all([
    Transaction.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(TX_POPULATE),
    Transaction.countDocuments(),
  ]);

  return {
    transactions: transactions.map((tx) => shapeTransaction(tx)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = { listUsers, getUser, setUserStatus, listAllTransactions };