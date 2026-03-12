const db = require('../config/db');

exports.getAll = async (req, res) => {
    try {
        const [teams] = await db.execute("SELECT id, name, short_name, city, logo, color1, color2 FROM teams ORDER BY id");
        res.json({ success: true, teams });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
