const pool = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function testLogin(email, password) {
    try {
        console.log(`Testing login for ${email}...`);
        const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email]);
        const user = rows[0];

        if (!user) {
            console.log("User not found");
            return;
        }

        console.log(`User found. Hash: ${user.password}`);
        const isMatch = await bcrypt.compare(password, user.password);
        console.log(`Password match: ${isMatch}`);
    } catch (error) {
        console.error("ERROR DETECTED:", error);
    } finally {
        pool.end();
    }
}

testLogin('annoukaamine@gmail.com', 'some_password'); // Replace with a likely password or just test the hash compatibility
