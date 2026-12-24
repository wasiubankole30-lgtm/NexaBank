const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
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

const registerUser = async ({ firstName, lastName, email, password, googleId }) => {
  const hashedPassword = password ? await bcrypt.hash(password, SALT_ROUNDS) : undefined;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const session = await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(async () => {
        const [user] = await User.create(
          [{ firstName, lastName, email, password: hashedPassword, googleId }],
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
  const passwordMatches = await bcrypt.compare(password, user?.password || DUMMY_HASH);

  if (!user?.password || !passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Please contact support.");
  }

  const account = await Account.findOne({ user: user._id });

  return { user, account };
};

const getAccountByUser = (userId) => Account.findOne({ user: userId });

const googleLogin = async (credential) => {
  let payload;
  try {
    const ticket = await new OAuth2Client().verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, "Google sign-in failed");
  }
  if (!payload.email_verified) throw new ApiError(401, "Google email is not verified");

  let user = await User.findOne({ googleId: payload.sub });
  if (!user) {
    const email = payload.email.toLowerCase();
    if (await User.exists({ email })) {
      throw new ApiError(409, "This email already has an account. Log in with your password.");
    }
    const clean = (value, fallback) => {
      const text = (value || "").trim().slice(0, 50);
      return text.length >= 2 ? text : fallback;
    };
    ({ user } = await registerUser({
      firstName: clean(payload.given_name, "Google"),
      lastName: clean(payload.family_name, "User"),
      email,
      googleId: payload.sub,
    }));
  }
  if (!user.isActive) throw new ApiError(403, "Your account has been deactivated. Please contact support.");
  return { user, account: await Account.findOne({ user: user._id }) };
};

module.exports = { registerUser, loginUser, getAccountByUser, googleLogin };