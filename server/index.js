const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'MySuP3rS3cr3tP@ssw0rd!!'; // Change this in production

app.use(cors());
app.use(bodyParser.json());

// Register Endpoint
app.post('/api/register', (req, res) => {
    const { username, password, email } = req.body;
    const query = 'INSERT INTO users (username, password, email) VALUES (?, ?, ?)';
    db.execute(query, [username, password, email], (err, results) => {
        if (err) {
            // Handle duplicate entry error (code 1062)
            if (err.code === 'ER_DUP_ENTRY') {
                res.status(409).json({ message: 'Username or email already exists' });
                return;
            }
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }
        res.status(201).json({ message: 'User registered successfully' });
    });
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // WARNING: In a real app, you MUST hash passwords (e.g., using bcrypt)
    // and use parameterized queries to prevent SQL injection.
    // For this simple demo, we are comparing plain text (NOT RECOMMENDED FOR PRODUCTION).

    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.execute(query, [username, password], (err, results) => {
        if (err) {
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }

        if (results.length > 0) {
            const user = results[0];
            const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
            res.json({ message: 'Login successful', token, user: { id: user.id, username: user.username } });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    });
});

// Get Books
app.get('/api/books', (req, res) => {
    const query = 'SELECT * FROM books ORDER BY created_at DESC';
    db.query(query, (err, results) => {
        if (err) {
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }
        res.json(results);
    });
});

// Add Book
app.post('/api/books', (req, res) => {
    const { title, author, status, user_id } = req.body;
    const query = 'INSERT INTO books (title, author, status, user_id) VALUES (?, ?, ?, ?)';
    db.execute(query, [title, author, status || 'To Read', user_id], (err, results) => {
        if (err) {
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }
        res.json({ message: 'Book added', id: results.insertId });
    });
});


// Get Books ById
app.get('/api/books/:id', (req, res) => {
    const query = 'SELECT * FROM books WHERE user_id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) {
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }
        res.json(results);
    });
});

// Delete Book
app.delete('/api/books/:id', (req, res) => {
    const query = 'DELETE FROM books WHERE id = ?';
    db.execute(query, [req.params.id], (err, results) => {
        if (err) {
            res.status(500).json({ message: 'Database error', error: err });
            return;
        }
        res.json({ message: 'Book deleted successfully' });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
