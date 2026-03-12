const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const matchRoutes = require('./routes/match.routes');
const teamRoutes = require('./routes/team.routes');
const stadiumRoutes = require('./routes/stadium.routes');
const ticketRoutes = require('./routes/ticket.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/stadiums', stadiumRoutes);
app.use('/api/tickets', ticketRoutes);

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: "Welcome to Botola Ticket API (Node.js)" });
});

// Start Server — test DB connection first
async function startServer() {
    try {
        const connection = await db.getConnection();
        console.log(`✅ Connecté à MySQL: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
        connection.release();

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error(`❌ Impossible de se connecter à MySQL:`, error.message);
        console.error(`   Vérifiez que XAMPP MySQL est démarré et que les infos dans .env sont correctes.`);
        process.exit(1);
    }
}

startServer();
