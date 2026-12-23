const transactionService = require("../services/transactionService");
const getPaging = require("../utils/paging");

const summary = (tx) => ({
  id: tx._id,
  reference: tx.reference,
  type: tx.type,
  amount: tx.amount,
  status: tx.status,
  description: tx.description,
  createdAt: tx.createdAt,
});

const withdraw = async (req, res) => {
  const { amount, description } = req.body;
  const result = await transactionService.withdraw(req.user._id, amount, description);
  res.status(201).json({ success: true, transaction: summary(result.transaction), balance: result.balance });
};

const deposit = async (req, res) => {
  const { amount, description } = req.body;
  const result = await transactionService.deposit(req.user._id, amount, description);
  res.status(201).json({ success: true, transaction: summary(result.transaction), balance: result.balance });
};

const transfer = async (req, res) => {
  const { toAccountNumber, amount, description } = req.body;
  const result = await transactionService.transfer(req.user._id, toAccountNumber, amount, description);
  res.status(201).json({ success: true, transaction: summary(result.transaction), balance: result.balance });
};

const listTransactions = async (req, res) => {
  const { page, limit } = getPaging(req.query);
  const data = await transactionService.listMyTransactions(req.user._id, page, limit);
  res.status(200).json({ success: true, ...data });
};

const getTransaction = async (req, res) => {
  const transaction = await transactionService.getMyTransaction(req.user._id, req.params.id);
  res.status(200).json({ success: true, transaction });
};

module.exports = { withdraw, deposit, transfer, listTransactions, getTransaction };