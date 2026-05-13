const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Automation script to:
 * 1. Connect to MySQL server
 * 2. Create the database if it doesn't exist
 * 3. Run the schema.sql to create tables
 */
async function setupDatabase() {
  console.log('--- DATABASE SETUP STARTED ---');

  // Connection config without database name initially
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD === 'your_password' ? '' : process.env.DB_PASSWORD, // Handle placeholder
    multipleStatements: true // Essential for running schema.sql
  };

  let connection;

  try {
    console.log(`Connecting to MySQL at ${config.host} as ${config.user}...`);
    connection = await mysql.createConnection(config);
    console.log('✅ Connected to MySQL server.');

    // 1. Create Database
    const dbName = process.env.DB_NAME || 'redstore_ecommerce';
    console.log(`Creating database "${dbName}" if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database "${dbName}" is ready.`);

    // 2. Use Database
    await connection.query(`USE ${dbName}`);

    // 3. Read and Execute schema.sql
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      console.log('Reading schema.sql...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      
      console.log('Executing schema.sql...');
      await connection.query(schemaSql);
      console.log('✅ Tables created successfully.');
    } else {
      console.warn('⚠️  Warning: schema.sql not found at ' + schemaPath);
    }

    console.log('--- DATABASE SETUP COMPLETED SUCCESSFULLY ---');
    console.log('You can now run: npm run dev');

  } catch (error) {
    console.error('❌ ERROR DURING SETUP:');
    console.error(error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('HINT: Check your DB_USER and DB_PASSWORD in the .env file.');
    }
  } finally {
    if (connection) await connection.end();
  }
}

setupDatabase();
