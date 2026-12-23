const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not set in the .env file");
  }

  const connection = await mongoose.connect(uri);

  console.log(`MongoDB connected, database: ${connection.connection.name}`);
};

module.exports = connectDB;