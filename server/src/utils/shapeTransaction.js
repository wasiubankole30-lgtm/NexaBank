// Populate settings that load the account owners' names for each transaction
const TX_POPULATE = [
  {
    path: "fromAccount",
    select: "accountNumber user",
    populate: { path: "user", select: "firstName lastName" },
  },
  {
    path: "toAccount",
    select: "accountNumber user",
    populate: { path: "user", select: "firstName lastName" },
  },
];

const accountSummary = (account) => {
  if (!account) return null;
  const user = account.user;
  return {
    accountNumber: account.accountNumber,
    name: user && user.firstName ? `${user.firstName} ${user.lastName}` : null,
  };
};

// If myAccountId is given, adds direction: "debit" (money out) or "credit" (money in)
const shapeTransaction = (tx, myAccountId = null) => {
  const shaped = {
    id: tx._id,
    reference: tx.reference,
    type: tx.type,
    amount: tx.amount,
    status: tx.status,
    description: tx.description,
    createdAt: tx.createdAt,
    from: accountSummary(tx.fromAccount),
    to: accountSummary(tx.toAccount),
  };

  if (myAccountId) {
    shaped.direction =
      tx.fromAccount && tx.fromAccount._id.equals(myAccountId) ? "debit" : "credit";
  }

  return shaped;
};

module.exports = { TX_POPULATE, shapeTransaction };