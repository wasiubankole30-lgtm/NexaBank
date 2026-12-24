const authService = require("../services/authService");
const generateToken = require("../utils/generateToken");

const toAccountSummary = (account) =>
  account
    ? {
        accountNumber: account.accountNumber,
        balance: account.balance,
        currency: account.currency,
      }
    : null;

const register = async (req, res) => {
  // Pick fields explicitly: anything else in the body (like "role") is ignored
  const { firstName, lastName, email, password } = req.body;

  const { user, account } = await authService.registerUser({
    firstName,
    lastName,
    email,
    password,
  });

  res.status(201).json({
    success: true,
    token: generateToken(user._id),
    user,
    account: toAccountSummary(account),
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const { user, account } = await authService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    token: generateToken(user._id),
    user,
    account: toAccountSummary(account),
  });
};

const getMe = async (req, res) => {
  const account = await authService.getAccountByUser(req.user._id);

  res.status(200).json({
    success: true,
    user: req.user,
    account: toAccountSummary(account),
  });
};

const googleLogin = async (req, res) => {
  const { user, account } = await authService.googleLogin(req.body.credential);
  res.status(200).json({ success: true, token: generateToken(user._id), user, account: toAccountSummary(account) });
};

module.exports = { register, login, getMe, googleLogin };