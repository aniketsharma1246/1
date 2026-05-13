const db = require('./config/db');

/**
 * Script to test the database connection and basic query execution.
 * Run this using: node src/test-connection.js
 */
const testConnection = async () => {
  console.log('Testing MySQL Connection...');
  
  try {
    // 1. Test basic connectivity by getting the current time from the server
    const [rows] = await db.query('SELECT NOW() AS current_time');
    
    console.log('----------------------------------------');
    console.log('✅ SUCCESS: Database is reachable!');
    console.log('Server Time:', rows[0].current_time);
    
    // 2. Test if the database exists and we can see tables
    const [tables] = await db.query('SHOW TABLES');
    console.log(`Tables found: ${tables.length}`);
    
    if (tables.length > 0) {
      console.log('List of tables:');
      tables.forEach(t => console.log(` - ${Object.values(t)[0]}`));
    } else {
      console.log('ℹ️  Note: No tables found. Did you run the schema.sql?');
    }
    
    console.log('----------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('----------------------------------------');
    console.error('❌ FAILED: Could not connect to the database.');
    console.error('Error details:', error.message);
    console.error('----------------------------------------');
    process.exit(1);
  }
};

testConnection();
