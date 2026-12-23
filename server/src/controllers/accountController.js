const accountService = require("../services/accountService");

const getMyAccount = async (req, res) => {
  const account = await accountService.getAccountByUserId(req.user._id);

  res.status(200).json({
    success: true,
    account: {
      accountNumber: account.accountNumber,
      balance: account.balance,
      currency: account.currency,
      createdAt: account.createdAt,
    },
  });
};

const lookupAccount = async (req, res) => {
  const recipient = await accountService.lookupRecipient(req.params.accountNumber);

  res.status(200).json({
    success: true,
    account: recipient,
  });
};

module.exports = { getMyAccount, lookupAccount };