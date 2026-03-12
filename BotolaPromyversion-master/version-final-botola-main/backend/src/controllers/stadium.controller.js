const db = require('../config/db');

exports.getAll = async (req, res) => {
    try {
        const [stadiums] = await db.execute("SELECT id, name, city, capacity, image, description FROM stadiums ORDER BY id");
        res.json({ success: true, stadiums });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
