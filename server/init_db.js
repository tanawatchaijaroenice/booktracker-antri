const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '12345678', // Matching the user's updated password
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL server:', err);
        return;
    }
    console.log('Connected to MySQL server');

    // Create Database
    connection.query('CREATE DATABASE IF NOT EXISTS antri_db', (err, result) => {
        if (err) {
            console.error('Error creating database:', err);
            connection.end();
            return;
        }
        console.log('Database antri_db created or already exists');

        // Use Database
        connection.changeUser({ database: 'antri_db' }, (err) => {
            if (err) {
                console.error('Error switching to antri_db:', err);
                connection.end();
                return;
            }

            // Create Users Table
            const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

            const createBooksTable = `
        CREATE TABLE IF NOT EXISTS books (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          author VARCHAR(255) NOT NULL,
          status ENUM('To Read', 'Reading', 'Completed') DEFAULT 'To Read',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

            connection.query(createUsersTable, (err, result) => {
                if (err) {
                    console.error('Error creating users table:', err);
                } else {
                    console.log('Users table created or already exists');
                    // Create Books Table after Users Table
                    connection.query(createBooksTable, (err, result) => {
                        if (err) {
                            console.error('Error creating books table:', err);
                        } else {
                            console.log('Books table created or already exists');
                        }
                        connection.end();
                    });
                }
            });
        });
    });
});
