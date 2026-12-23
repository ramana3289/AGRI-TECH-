const mongoose = require('mongoose');

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!cachedPromise) {
    const isCloudServerless = Boolean(
      process.env.NETLIFY || process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
    );
    const uri = process.env.MONGO_URI;
    if (!uri && isCloudServerless) {
      return Promise.reject(
        new Error('MONGO_URI environment variable is not configured for cloud deployment.')
      );
    }
    cachedPromise = mongoose
      .connect(uri || 'mongodb://127.0.0.1:27017/agritech', { serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }
  return cachedPromise;
};

module.exports = connectDB;
