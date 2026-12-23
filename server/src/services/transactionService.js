const mongoose = require("mongoose");
const Account = require("../models/Account");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const generateReference = require("../utils/generateReference");
const { TX_POPULATE, shapeTransaction } = require("../utils/shapeTransaction");

// Runs fn inside a MongoDB transaction: everything commits together, or nothing does
const runInTransaction = async (fn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

// Subtracts money ONLY IF the balance is large enough, as one atomic operation
const debitAccount = async (userId, amount, session) => {
  const account = await Account.findOneAndUpdate(
    { user: userId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { returnDocument: "after", session }
  );

  if (account) return account;

  const exists = await Account.exists({ user: userId }).session(session);
  if (!exists) throw new ApiError(404, "No account found for this user");
  throw new ApiError(400, "Insufficient funds");
};

const withdraw = (userId, amount, description) =>
  runInTransaction(async (session) => {
    const account = await debitAccount(userId, amount, session);

    const [transaction] = await Transaction.create(
      [
        {
          reference: generateReference(),
          type: "withdrawal",
          amount,
          fromAccount: account._id,
          description: description || "Withdrawal",
        },
      ],
      { session }
    );

    return { transaction, balance: account.balance };
  });

const deposit = (userId, amount, description) =>
  runInTransaction(async (session) => {
    const account = await Account.findOneAndUpdate(
      { user: userId },
      { $inc: { balance: amount } },
      { returnDocument: "after", session }
    );

    if (!account) throw new ApiError(404, "No account found for this user");

    const [transaction] = await Transaction.create(
      [
        {
          reference: generateReference(),
          type: "deposit",
          amount,
          toAccount: account._id,
          description: description || "Account funding (simulated)",
        },
      ],
      { session }
    );

    return { transaction, balance: account.balance };
  });

const transfer = (userId, toAccountNumber, amount, description) =>
  runInTransaction(async (session) => {
    // 1. Check the recipient BEFORE any money moves
    const recipient = await Account.findOne({ accountNumber: toAccountNumber }).session(session);
    const recipientUser = recipient
      ? await User.findById(recipient.user).select("isActive").session(session)
      : null;

    if (!recipient || !recipientUser || !recipientUser.isActive) {
      throw new ApiError(404, "Recipient account unavailable");
    }

    if (recipient.user.equals(userId)) {
      throw new ApiError(400, "You cannot transfer to your own account");
    }

    // 2. Debit the sender (fails cleanly if funds are short)
    const sender = await debitAccount(userId, amount, session);

    // 3. Credit the recipient
    await Account.updateOne({ _id: recipient._id }, { $inc: { balance: amount } }, { session });

    // 4. Record it: one document for the whole transfer
    const [transaction] = await Transaction.create(
      [
        {
          reference: generateReference(),
          type: "transfer",
          amount,
          fromAccount: sender._id,
          toAccount: recipient._id,
          description: description || "Transfer",
        },
      ],
      { session }
    );

    return { transaction, balance: sender.balance };
  });

const getMyAccountId = async (userId) => {
  const account = await Account.findOne({ user: userId }).select("_id");
  if (!account) throw new ApiError(404, "No account found for this user");
  return account._id;
};

const listMyTransactions = async (userId, page, limit) => {
  const accountId = await getMyAccountId(userId);
  const filter = { $or: [{ fromAccount: accountId }, { toAccount: accountId }] };

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(TX_POPULATE),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions: transactions.map((tx) => shapeTransaction(tx, accountId)),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const getMyTransaction = async (userId, transactionId) => {
  const accountId = await getMyAccountId(userId);

  // The $or means a transaction is only found if MY account is on one side of it
  const transaction = await Transaction.findOne({
    _id: transactionId,
    $or: [{ fromAccount: accountId }, { toAccount: accountId }],
  }).populate(TX_POPULATE);

  if (!transaction) throw new ApiError(404, "Transaction not found");

  return shapeTransaction(transaction, accountId);
};

module.exports = { withdraw, deposit, transfer, listMyTransactions, getMyTransaction };