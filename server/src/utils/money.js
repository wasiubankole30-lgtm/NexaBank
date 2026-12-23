// All money in NexaBank is stored as whole kobo (1 naira = 100 kobo)
const NAIRA = 100;

const OPENING_BALANCE_KOBO = 500000 * NAIRA; // ₦500,000 given at registration
const MIN_AMOUNT_KOBO = 1 * NAIRA; // ₦1 minimum for transfers and withdrawals
const MIN_DEPOSIT_KOBO = 100 * NAIRA; // ₦100 minimum for deposits
const MAX_AMOUNT_KOBO = 1000000 * NAIRA; // ₦1,000,000 maximum per transaction

module.exports = {
  NAIRA,
  OPENING_BALANCE_KOBO,
  MIN_AMOUNT_KOBO,
  MIN_DEPOSIT_KOBO,
  MAX_AMOUNT_KOBO,
};