const mongoose = require('mongoose');

// Connects to MongoDB using MONGO_URI from .env.
const connectDB = async () => {
  try {
    // Avoid extra buffering when DB is unavailable; fail fast.
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
