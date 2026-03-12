<?php
require_once __DIR__ . '/config.php';

$stmt = $pdo->query("
    SELECT 
        m.id, m.team1_id, m.team2_id, m.stadium_id,
        m.match_date, m.matchday,
        m.price_vip, m.price_tribune, m.price_populaire,
        m.available_seats, m.seats_total, m.status,
        t1.name AS home_team, t1.short_name AS home_short, t1.logo AS home_logo, t1.color1 AS home_color1, t1.color2 AS home_color2, t1.city AS home_city,
        t2.name AS away_team, t2.short_name AS away_short, t2.logo AS away_logo, t2.color1 AS away_color1, t2.color2 AS away_color2, t2.city AS away_city,
        s.name AS stadium_name, s.city AS stadium_city, s.capacity AS stadium_capacity, s.image AS stadium_image
    FROM matches m
    JOIN teams t1 ON m.team1_id = t1.id
    JOIN teams t2 ON m.team2_id = t2.id
    JOIN stadiums s ON m.stadium_id = s.id
    ORDER BY m.match_date ASC
");

$matches = $stmt->fetchAll();

// Format numeric fields
foreach ($matches as &$m) {
    $m['id'] = (int)$m['id'];
    $m['team1_id'] = (int)$m['team1_id'];
    $m['team2_id'] = (int)$m['team2_id'];
    $m['stadium_id'] = (int)$m['stadium_id'];
    $m['matchday'] = (int)$m['matchday'];
    $m['price_vip'] = (float)$m['price_vip'];
    $m['price_tribune'] = (float)$m['price_tribune'];
    $m['price_populaire'] = (float)$m['price_populaire'];
    $m['available_seats'] = (int)$m['available_seats'];
    $m['seats_total'] = (int)$m['seats_total'];
    $m['stadium_capacity'] = (int)$m['stadium_capacity'];
}

jsonResponse(["success" => true, "matches" => $matches]);
