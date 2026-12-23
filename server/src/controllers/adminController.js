const adminService = require("../services/adminService");
const getPaging = require("../utils/paging");

const listUsers = async (req, res) => {
  const { page, limit } = getPaging(req.query);
  const data = await adminService.listUsers(page, limit);
  res.status(200).json({ success: true, ...data });
};

const getUser = async (req, res) => {
  const user = await adminService.getUser(req.params.id);
  res.status(200).json({ success: true, user });
};

const setUserStatus = async (req, res) => {
  const user = await adminService.setUserStatus(req.user._id, req.params.id, req.body.isActive);
  res.status(200).json({ success: true, user });
};

const listTransactions = async (req, res) => {
  const { page, limit } = getPaging(req.query);
  const data = await adminService.listAllTransactions(page, limit);
  res.status(200).json({ success: true, ...data });
};

module.exports = { listUsers, getUser, setUserStatus, listTransactions };