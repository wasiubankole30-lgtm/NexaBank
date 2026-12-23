const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const generateAccountNumber = require("../utils/generateAccountNumber");
const generateReference = require("../utils/generateReference");
const { OPENING_BALANCE_KOBO } = require("../utils/money");

const SALT_ROUNDS = 12;
const MAX_ATTEMPTS = 5;
// A throwaway hash, used so login takes the same time whether or not the email exists
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", SALT_ROUNDS);

const registerUser = async ({ firstName, lastName, email, password }) => {
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const session = await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(async () => {
        const [user] = await User.create(
          [{ firstName, lastName, email, password: hashedPassword }],
          { session }


          
        );

        const [account] = await Account.create(
          [
            {
              user: user._id,
              accountNumber: generateAccountNumber(),
              balance: OPENING_BALANCE_KOBO,
            },
          ],
          { session }
        );

        await Transaction.create(
          [
            {
              reference: generateReference(),
              type: "deposit",
              amount: OPENING_BALANCE_KOBO,
              toAccount: account._id,
              description: "Opening balance",
            },
          ],
          { session }
        );

        result = { user, account };
      });

      return result;
    } catch (error) {
      if (error.code === 11000 && error.keyPattern?.email) {
        throw new ApiError(409, "Email is already registered");
      }
      // Account number collision: try again with a new random number
      if (error.code === 11000 && error.keyPattern?.accountNumber && attempt < MAX_ATTEMPTS) {
        continue;
      }
      throw error;
    } finally {
      await session.endSession();
    }
  }
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  // Always run bcrypt, even for unknown emails, so timing doesn't reveal which emails exist
  const passwordMatches = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);

  if (!user || !passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Please contact support.");
  }

  const account = await Account.findOne({ user: user._id });

  return { user, account };
};

const getAccountByUser = (userId) => Account.findOne({ user: userId });

module.exports = { registerUser, loginUser, getAccountByUser };