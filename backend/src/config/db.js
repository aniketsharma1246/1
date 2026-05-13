const mysql = require('mysql2');
require('dotenv').config();

/**
 * MySQL Database Configuration using a Connection Pool
 * This approach is efficient for handling multiple concurrent requests
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'redstore_ecommerce',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Convert pool to use promises for async/await support
const db = pool.promise();

// Check the database connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('--- DATABASE ERROR ---');
    console.error('Connection failed! Please check your .env settings or MySQL server status.');
    console.error(`Error Code: ${err.code}`);
    console.error(`Message: ${err.message}`);
    console.error('-----------------------');
  } else {
    console.log('--- DATABASE SUCCESS ---');
    console.log(`Connected to MySQL: ${process.env.DB_NAME}`);
    console.log('------------------------');
    connection.release();
  }
});

module.exports = db;
