const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './backend/.env' });

async function checkAndResetAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME
    });

    try {
        console.log("Recherche de l'utilisateur admin...");
        const [rows] = await connection.execute("SELECT * FROM users WHERE email = ?", ['admin@botola.ma']);
        
        if (rows.length === 0) {
            console.log("Admin introuvable. Création de l'admin...");
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await connection.execute(
                "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
                ['Admin Botola', 'admin@botola.ma', hashedPassword, 'admin']
            );
            console.log("Admin créé avec succès !");
        } else {
            console.log("Admin trouvé. Réinitialisation du mot de passe...");
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await connection.execute(
                "UPDATE users SET password = ? WHERE email = ?",
                [hashedPassword, 'admin@botola.ma']
            );
            console.log("Mot de passe admin réinitialisé à 'admin123' !");
        }

        // Also check if matches exist
        const [matchRows] = await connection.execute("SELECT COUNT(*) as count FROM matches");
        console.log(`Nombre de matchs en base : ${matchRows[0].count}`);

    } catch (err) {
        console.error("Erreur lors de la vérification :", err.message);
    } finally {
        await connection.end();
    }
}

checkAndResetAdmin();
