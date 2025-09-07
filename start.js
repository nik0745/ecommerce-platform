#!/usr/bin/env node

// Set default environment variables if not already set
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'development';
}

if (!process.env.PORT) {
  process.env.PORT = 5000;
}

if (!process.env.MONGODB_URI) {
  process.env.MONGODB_URI = 'mongodb://localhost:27017/gocart';
}

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'gocart-super-secret-jwt-key-development-2024';
}

if (!process.env.SESSION_SECRET) {
  process.env.SESSION_SECRET = 'gocart-session-secret-key-development-2024';
}

if (!process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL = 'http://localhost:3000';
}

console.log('🚀 Starting GoCart Backend Server...');
console.log('=====================================');
console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
console.log(`🔌 Port: ${process.env.PORT}`);
console.log(`🗄️  Database: ${process.env.MONGODB_URI}`);
console.log(`🔗 Frontend: ${process.env.FRONTEND_URL}`);
console.log('');

// Check if MongoDB is available
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  console.log('📊 Database:', mongoose.connection.name);
  console.log('');
  
  // Start the server
  require('./server.js');
})
.catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  console.log('');
  console.log('💡 Troubleshooting:');
  console.log('   1. Make sure MongoDB is running');
  console.log('   2. Check if MongoDB is accessible at:', process.env.MONGODB_URI);
  console.log('   3. For local development, run: mongod');
  console.log('   4. Or use MongoDB Atlas cloud service');
  console.log('');
  console.log('🔧 You can also set MONGODB_URI in your .env file');
  console.log('');
  process.exit(1);
});
