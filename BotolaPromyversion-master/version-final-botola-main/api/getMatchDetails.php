<?php
require_once __DIR__ . '/config.php';

if (!isset($_GET['id'])) {
    jsonResponse(["success" => false, "error" => "Match ID requis"], 400);
}

$matchId = (int)$_GET['id'];

$stmt = $pdo->prepare("
    SELECT 
        m.id, m.team1_id, m.team2_id, m.stadium_id,
        m.match_date, m.matchday,
        m.price_vip, m.price_tribune, m.price_populaire,
        m.available_seats, m.seats_total, m.status,
        t1.name AS home_team, t1.short_name AS home_short, t1.logo AS home_logo, t1.color1 AS home_color1, t1.color2 AS home_color2,
        t2.name AS away_team, t2.short_name AS away_short, t2.logo AS away_logo, t2.color1 AS away_color1, t2.color2 AS away_color2,
        s.name AS stadium_name, s.city AS stadium_city, s.capacity AS stadium_capacity, s.image AS stadium_image, s.description AS stadium_description
    FROM matches m
    JOIN teams t1 ON m.team1_id = t1.id
    JOIN teams t2 ON m.team2_id = t2.id
    JOIN stadiums s ON m.stadium_id = s.id
    WHERE m.id = ?
");

$stmt->execute([$matchId]);
$match = $stmt->fetch();

if (!$match) {
    jsonResponse(["success" => false, "error" => "Match introuvable"], 404);
}

// Format numeric fields
$match['id'] = (int)$match['id'];
$match['team1_id'] = (int)$match['team1_id'];
$match['team2_id'] = (int)$match['team2_id'];
$match['stadium_id'] = (int)$match['stadium_id'];
$match['matchday'] = (int)$match['matchday'];
$match['price_vip'] = (float)$match['price_vip'];
$match['price_tribune'] = (float)$match['price_tribune'];
$match['price_populaire'] = (float)$match['price_populaire'];
$match['available_seats'] = (int)$match['available_seats'];
$match['seats_total'] = (int)$match['seats_total'];
$match['stadium_capacity'] = (int)$match['stadium_capacity'];

jsonResponse(["success" => true, "match" => $match]);
