const db = require('../config/db');

exports.bookTicket = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { match_id, zone, quantity, total_price } = req.body;
        const user_id = req.userId;

        if (!match_id || !zone || !quantity || !total_price) {
            return res.status(400).json({ success: false, error: "Tous les champs sont requis" });
        }

        // Check if seats available
        const [matchRows] = await connection.execute("SELECT available_seats FROM matches WHERE id = ? FOR UPDATE", [match_id]);
        if (matchRows.length === 0) {
            throw new Error("Match introuvable");
        }

        if (matchRows[0].available_seats < quantity) {
            throw new Error("Désolé, plus de places disponibles pour cette quantité");
        }

        // Generate Seat Number (simulation)
        const seat_number = `${zone.charAt(0)}${Math.floor(Math.random() * 100) + 1}`;
        const qr_code = `BOTOLA-${match_id}-${user_id}-${Date.now()}`;

        // Create Ticket
        const [result] = await connection.execute(
            "INSERT INTO tickets (user_id, match_id, seat_number, zone, quantity, total_price, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [user_id, match_id, seat_number, zone, quantity, total_price, qr_code]
        );

        // Update available seats
        await connection.execute("UPDATE matches SET available_seats = available_seats - ? WHERE id = ?", [quantity, match_id]);

        await connection.commit();

        res.status(201).json({
            success: true,
            ticket: {
                id: result.insertId,
                seat_number,
                qr_code
            }
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, error: error.message });
    } finally {
        connection.release();
    }
};

exports.getUserTickets = async (req, res) => {
    try {
        const [tickets] = await db.execute(`
            SELECT 
                t.*,
                m.match_date, m.status AS match_status,
                t1.short_name AS home_short, t1.id AS home_team_id,
                t2.short_name AS away_short, t2.id AS away_team_id,
                s.name AS stadium_name
            FROM tickets t
            JOIN matches m ON t.match_id = m.id
            JOIN teams t1 ON m.team1_id = t1.id
            JOIN teams t2 ON m.team2_id = t2.id
            JOIN stadiums s ON m.stadium_id = s.id
            WHERE t.user_id = ?
            ORDER BY t.booking_date DESC
        `, [req.userId]);

        res.json({ success: true, tickets });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
