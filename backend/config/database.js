const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Eklakalam@7070',
  database: process.env.DB_NAME || 'creditsea',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database schema
const initDB = async () => {
  try {
    const connection = await pool.getConnection();
    
    // Create reports table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        pan VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        mobile_phone VARCHAR(15),
        credit_score INT,
        total_accounts INT DEFAULT 0,
        active_accounts INT DEFAULT 0,
        closed_accounts INT DEFAULT 0,
        current_balance DECIMAL(15,2) DEFAULT 0,
        secured_amount DECIMAL(15,2) DEFAULT 0,
        unsecured_amount DECIMAL(15,2) DEFAULT 0,
        last_7_days_enquiries INT DEFAULT 0,
        credit_accounts JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    connection.release();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};

module.exports = { pool, initDB };