const mongoose = require('mongoose');

// Test database connection
async function testConnection() {
  try {
    console.log('🔌 Testing MongoDB connection...');
    
    // Test connection without starting the full server
    await mongoose.connect('mongodb://localhost:27017/gocart', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB connection successful!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    console.log('🔢 Port:', mongoose.connection.port);
    
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Connection closed successfully');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n💡 Make sure MongoDB is running on your system');
    console.log('💡 You can start MongoDB with: mongod');
    console.log('💡 Or use MongoDB Atlas cloud service');
  }
}

// Test environment variables
function testEnvironment() {
  console.log('\n🔧 Testing environment configuration...');
  
  const required = [
    'MONGODB_URI',
    'JWT_SECRET',
    'SESSION_SECRET'
  ];
  
  const optional = [
    'STRIPE_SECRET_KEY',
    'CLOUDINARY_CLOUD_NAME',
    'EMAIL_USER'
  ];
  
  console.log('\n📋 Required environment variables:');
  required.forEach(key => {
    const value = process.env[key];
    if (value) {
      console.log(`✅ ${key}: ${value.substring(0, 20)}...`);
    } else {
      console.log(`❌ ${key}: Not set`);
    }
  });
  
  console.log('\n📋 Optional environment variables:');
  optional.forEach(key => {
    const value = process.env[key];
    if (value) {
      console.log(`✅ ${key}: ${value.substring(0, 20)}...`);
    } else {
      console.log(`⚠️  ${key}: Not set (optional)`);
    }
  });
}

// Test package.json scripts
function testScripts() {
  console.log('\n📦 Testing package.json scripts...');
  
  const packageJson = require('./package.json');
  const scripts = packageJson.scripts;
  
  console.log('Available scripts:');
  Object.keys(scripts).forEach(script => {
    console.log(`  ${script}: ${scripts[script]}`);
  });
}

// Main test function
async function runTests() {
  console.log('🧪 GoCart Backend - Server Test Suite');
  console.log('=====================================\n');
  
  testEnvironment();
  testScripts();
  await testConnection();
  
  console.log('\n🎉 Test suite completed!');
  console.log('\n🚀 To start the server:');
  console.log('   npm run dev    (development with auto-reload)');
  console.log('   npm start      (production)');
  console.log('\n📚 Check README.md for setup instructions');
}

// Run tests
runTests().catch(console.error);
