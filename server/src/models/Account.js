const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Account owner is required"],
      unique: true,
    },
    accountNumber: {
      type: String,
      required: [true, "Account number is required"],
      unique: true,
      match: [/^\d{10}$/, "Account number must be exactly 10 digits"],
    },
    balance: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Balance cannot be negative"],
      validate: {
        validator: Number.isSafeInteger,
        message: "Balance must be a whole number of kobo",
      },
    },
    currency: {
      type: String,
      enum: ["NGN"],
      default: "NGN",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Account = mongoose.model("Account", accountSchema);

module.exports = Account;