const mongoose = require('mongoose');

const readyStateLabel = (state) =>
  ({
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }[state] || 'unknown');

const connectDB = async (uri) => {
  try {
    console.log('[DB] Attempting MongoDB connection...');
    await mongoose.connect(uri, {
      autoIndex: true,
    });
    console.log(`[DB] MongoDB status: ${readyStateLabel(mongoose.connection.readyState)}`);
  } catch (error) {
    console.error('[DB] Mongo connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

