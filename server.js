const express = require('express');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to parse form data and JSON
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static frontend files from a 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Simulated Database
const userDatabase = [];

// REGISTRATION ENDPOINT
app.post('/api/register', async (req, res) => {
    try {
        console.log("📝 NEW SIGNUP ATTEMPT:", req.body);
        const { username, password } = req.body;
        

        // Check if user already exists
        const userExists = userDatabase.find(user => user.username === username);
        if (userExists) {
            return res.status(400).json({ success: false, message: "Username already taken." });
        }

        // Hash the password securely (Salt rounds = 10)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save to our simulated database
        const newUser = {
            id: Date.now(),
            username: username,
            password: hashedPassword // Only the hash is saved!
        };
        userDatabase.push(newUser);

        console.log("Database State:", userDatabase); // Log to console to see it working
        res.json({ success: true, message: "User registered successfully!" });

    } catch (error) {
        res.status(500).json({ success: false, message: "Server error." });
    }
});

// LOGIN ENDPOINT
app.post('/api/login', async (req, res) => {
    try {
        console.log("🔐 NEW LOGIN ATTEMPT:", req.body);
        const { username, password } = req.body;

        // Find user in database
        const user = userDatabase.find(user => user.username === username);
        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid username or password." });
        }

        // Compare incoming password with the stored hash
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid username or password." });
        }

        res.json({ success: true, message: `Welcome back, ${username}! Login successful.` });

    } catch (error) {
        res.status(500).json({ success: false, message: "Server error." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running smoothly at http://localhost:${PORT}`);
});