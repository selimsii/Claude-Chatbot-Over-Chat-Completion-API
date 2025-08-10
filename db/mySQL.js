// db/mysql.js
const mysql = require('mysql2/promise');

// Create connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'chatbot_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Initialize database tables
async function initDB() {
    try {
        // Create database if not exists
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });
        
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'chatbot_db'}`);
        await connection.end();

        // Create tables
        await createTables();
        
        console.log('✅ Database initialized successfully');
    } catch (error) {
        console.error('❌ Database initialization error:', error);
        throw error;
    }
}

// Create tables
async function createTables() {
    const queries = [
        // Users table
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(100) UNIQUE NOT NULL,
            username VARCHAR(100),
            email VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Conversations table
        `CREATE TABLE IF NOT EXISTS conversations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(100),
            title VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_user_id (user_id)
        )`,
        
        // Messages table
        `CREATE TABLE IF NOT EXISTS messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            conversation_id INT,
            role ENUM('user', 'assistant', 'system') NOT NULL,
            content TEXT NOT NULL,
            token_count INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
            INDEX idx_conversation_created (conversation_id, created_at)
        )`,
        
        // Token usage table
        `CREATE TABLE IF NOT EXISTS token_usage (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(100),
            date DATE,
            input_tokens INT DEFAULT 0,
            output_tokens INT DEFAULT 0,
            total_cost DECIMAL(10, 4) DEFAULT 0,
            UNIQUE KEY unique_user_date (user_id, date),
            INDEX idx_user_id (user_id)
        )`,
        
        // Documents table (for future use)
        `CREATE TABLE IF NOT EXISTS documents (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(100),
            conversation_id INT,
            filename VARCHAR(255),
            file_type VARCHAR(50),
            file_size INT,
            file_path VARCHAR(500),
            summary TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_conversation_id (conversation_id)
        )`,
        
        // Document chunks table (for future use)
        `CREATE TABLE IF NOT EXISTS document_chunks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            document_id INT,
            chunk_index INT,
            content TEXT,
            token_count INT,
            embedding BLOB,
            FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
            INDEX idx_doc_chunk (document_id, chunk_index)
        )`
    ];

    for (const query of queries) {
        try {
            await pool.execute(query);
        } catch (error) {
            console.error('Error creating table:', error.message);
            throw error;
        }
    }
}

module.exports = {
    pool,
    initDB
};