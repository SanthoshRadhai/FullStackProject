require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const seedDefaultAdmin = require('./utils/seedAdmin');

const PORT = process.env.PORT || 5000;
const { MONGODB_URI } = process.env;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI. Please set your MongoDB Atlas connection string in the environment.');
  process.exit(1);
}

const start = async () => {
  await connectDB(MONGODB_URI);
  try {
    console.log('[DB] Connected host:', new URL(MONGODB_URI).host);
  } catch {
    console.log('[DB] Connected using provided MongoDB URI');
  }
  await seedDefaultAdmin();
  http.createServer(app).listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

start();

