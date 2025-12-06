const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'event_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('\n❌ DATABASE CONNECTION FAILED!');
    console.error('Error:', err.message);
    console.error('\n📋 Troubleshooting Steps:');
    
    if (err.code === 'ECONNREFUSED') {
      console.error('  1. MySQL server is NOT RUNNING');
      console.error('  2. Install MySQL or XAMPP from:');
      console.error('     • XAMPP: https://www.apachefriends.org/download.html');
      console.error('     • MySQL: https://dev.mysql.com/downloads/installer/');
      console.error('  3. Start MySQL service');
      console.error('  4. Create database: CREATE DATABASE event_management;');
      console.error('  5. Import schema: SOURCE database/schema.sql;');
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('  1. Wrong username or password');
      console.error('  2. Check backend/.env file:');
      console.error(`     DB_USER=${process.env.DB_USER}`);
      console.error(`     DB_PASSWORD=${process.env.DB_PASSWORD ? '(set)' : '(empty)'}`);
      console.error('  3. Update with correct MySQL credentials');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('  1. Database "event_management" does NOT exist');
      console.error('  2. Create it in MySQL:');
      console.error('     CREATE DATABASE event_management;');
      console.error('  3. Import schema from: database/schema.sql');
    }
    
    console.error('\n⚠️  Backend is running but WITHOUT database!');
    console.error('    API calls will fail until MySQL is properly configured.\n');
    return;
  }
  console.log('✓ Database connected successfully');
  connection.release();
});

module.exports = pool.promise();
