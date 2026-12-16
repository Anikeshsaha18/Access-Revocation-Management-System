const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/access_revocation';
  await mongoose.connect(uri, { dbName: 'access_revocation' });
  console.log('MongoDB connected');
};

module.exports = connectDB;