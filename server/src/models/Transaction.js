const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: [true, "Transaction reference is required"],
      unique: true,
      immutable: true,
    },
    type: {
      type: String,
      enum: ["transfer", "withdrawal", "deposit"],
      required: [true, "Transaction type is required"],
      immutable: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be at least 1 kobo"],
      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be a whole number of kobo",
      },
      immutable: true,
    },
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      default: null,
      immutable: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      default: null,
      immutable: true,
    },
    status: {
      type: String,
      enum: ["completed"],
      default: "completed",
      immutable: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [100, "Description must be at most 100 characters"],
      default: "",
      immutable: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Each transaction type must have the right accounts attached
transactionSchema.pre("validate", function () {
  const { type, fromAccount, toAccount } = this;

  if (type === "transfer") {
    if (!fromAccount) this.invalidate("fromAccount", "A transfer needs a sender account");
    if (!toAccount) this.invalidate("toAccount", "A transfer needs a recipient account");
    if (fromAccount && toAccount && fromAccount.equals(toAccount)) {
      this.invalidate("toAccount", "Cannot transfer to the same account");
    }
  } else if (type === "withdrawal") {
    if (!fromAccount) this.invalidate("fromAccount", "A withdrawal needs a source account");
    if (toAccount) this.invalidate("toAccount", "A withdrawal cannot have a recipient account");
  } else if (type === "deposit") {
    if (!toAccount) this.invalidate("toAccount", "A deposit needs a destination account");
    if (fromAccount) this.invalidate("fromAccount", "A deposit cannot have a sender account");
  }
});

// Indexes for fast history queries
transactionSchema.index({ fromAccount: 1, createdAt: -1 });
transactionSchema.index({ toAccount: 1, createdAt: -1 });
transactionSchema.index({ createdAt: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;