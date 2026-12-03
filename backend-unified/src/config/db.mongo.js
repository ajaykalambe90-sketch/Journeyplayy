const mongoose = require('mongoose');
const env = require('./env');

let isConnected = false;

const connect = async () => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  try {
    await mongoose.connect(env.mongo.uri, env.mongo.options);
    isConnected = true;
    console.log('MongoDB connected successfully');

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
};

const disconnect = async () => {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
  console.log('MongoDB disconnected gracefully');
};

module.exports = {
  connect,
  disconnect,
  getConnection: () => mongoose.connection,
  isConnected: () => isConnected,
};