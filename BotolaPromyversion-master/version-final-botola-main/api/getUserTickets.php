<?php
require_once __DIR__ . '/config.php';

if (!isset($_GET['user_id'])) {
    jsonResponse(["success" => false, "error" => "user_id requis"], 400);
}

$userId = (int)$_GET['user_id'];

$stmt = $pdo->prepare("
    SELECT 
        t.id, t.seat_number, t.zone, t.quantity, t.total_price, t.qr_code, t.booking_date,
        m.id AS match_id, m.match_date, m.status AS match_status,
        m.price_vip, m.price_tribune, m.price_populaire,
        t1.name AS home_team, t1.short_name AS home_short, t1.logo AS home_logo,
        t1.id AS home_team_id, t1.color1 AS home_color1, t1.color2 AS home_color2,
        t2.name AS away_team, t2.short_name AS away_short, t2.logo AS away_logo,
        t2.id AS away_team_id, t2.color1 AS away_color1, t2.color2 AS away_color2,
        s.name AS stadium_name, s.city AS stadium_city
    FROM tickets t
    JOIN matches m ON t.match_id = m.id
    JOIN teams t1 ON m.team1_id = t1.id
    JOIN teams t2 ON m.team2_id = t2.id
    JOIN stadiums s ON m.stadium_id = s.id
    WHERE t.user_id = ?
    ORDER BY t.booking_date DESC
");
$stmt->execute([$userId]);
$tickets = $stmt->fetchAll();

// Format numeric fields
foreach ($tickets as &$ticket) {
    $ticket['id'] = (int)$ticket['id'];
    $ticket['match_id'] = (int)$ticket['match_id'];
    $ticket['quantity'] = (int)$ticket['quantity'];
    $ticket['total_price'] = (float)$ticket['total_price'];
    $ticket['home_team_id'] = (int)$ticket['home_team_id'];
    $ticket['away_team_id'] = (int)$ticket['away_team_id'];
}

jsonResponse(["success" => true, "tickets" => $tickets]);
