const db = require('../config/db');

exports.getAll = async (req, res) => {
    try {
        const [matches] = await db.execute(`
            SELECT 
                m.*,
                t1.name AS home_team, t1.short_name AS home_short, t1.logo AS home_logo, t1.color1 AS home_color1, t1.color2 AS home_color2, t1.city AS home_city,
                t2.name AS away_team, t2.short_name AS away_short, t2.logo AS away_logo, t2.color1 AS away_color1, t2.color2 AS away_color2, t2.city AS away_city,
                s.name AS stadium_name, s.city AS stadium_city, s.capacity AS stadium_capacity, s.image AS stadium_image
            FROM matches m
            JOIN teams t1 ON m.team1_id = t1.id
            JOIN teams t2 ON m.team2_id = t2.id
            JOIN stadiums s ON m.stadium_id = s.id
            ORDER BY m.match_date ASC
        `);
        res.json({ success: true, matches });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getOne = async (req, res) => {
    try {
        const [matches] = await db.execute(`
            SELECT 
                m.*,
                t1.name AS home_team, t1.short_name AS home_short, t1.logo AS home_logo, t1.color1 AS home_color1, t1.color2 AS home_color2,
                t2.name AS away_team, t2.short_name AS away_short, t2.logo AS away_logo, t2.color1 AS away_color1, t2.color2 AS away_color2,
                s.name AS stadium_name, s.city AS stadium_city, s.capacity AS stadium_capacity, s.image AS stadium_image, s.description AS stadium_description
            FROM matches m
            JOIN teams t1 ON m.team1_id = t1.id
            JOIN teams t2 ON m.team2_id = t2.id
            JOIN stadiums s ON m.stadium_id = s.id
            WHERE m.id = ?
        `, [req.params.id]);

        if (matches.length === 0) {
            return res.status(404).json({ success: false, error: "Match introuvable" });
        }

        res.json({ success: true, match: matches[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        const { team1_id, team2_id, stadium_id, match_date, price_vip, price_tribune, price_populaire, available_seats } = req.body;
        
        const [result] = await db.execute(
            "INSERT INTO matches (team1_id, team2_id, stadium_id, match_date, price_vip, price_tribune, price_populaire, available_seats, seats_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [team1_id, team2_id, stadium_id, match_date, price_vip, price_tribune, price_populaire, available_seats, available_seats]
        );

        res.status(201).json({ success: true, match: { id: result.insertId } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        const [result] = await db.execute("DELETE FROM matches WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: "Match introuvable" });
        }
        res.json({ success: true, message: "Match supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
