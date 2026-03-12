<?php
require_once __DIR__ . '/config.php';

$data = getPostData();

$required = ['team1_id', 'team2_id', 'stadium_id', 'match_date', 'price_vip', 'price_tribune', 'price_populaire', 'available_seats'];
foreach ($required as $field) {
    if (!isset($data[$field])) {
        jsonResponse(["success" => false, "error" => "Champ requis manquant: $field"], 400);
    }
}

$team1_id = (int)$data['team1_id'];
$team2_id = (int)$data['team2_id'];
$stadiumId = (int)$data['stadium_id'];
$matchDate = $data['match_date'];
$matchday = isset($data['matchday']) ? (int)$data['matchday'] : 1;
$priceVip = (float)$data['price_vip'];
$priceTribune = (float)$data['price_tribune'];
$pricePopulaire = (float)$data['price_populaire'];
$availableSeats = (int)$data['available_seats'];
$seatsTotal = isset($data['seats_total']) ? (int)$data['seats_total'] : $availableSeats;

$stmt = $pdo->prepare("
    INSERT INTO matches (team1_id, team2_id, stadium_id, match_date, matchday, price_vip, price_tribune, price_populaire, available_seats, seats_total, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED')
");
$stmt->execute([$team1_id, $team2_id, $stadiumId, $matchDate, $matchday, $priceVip, $priceTribune, $pricePopulaire, $availableSeats, $seatsTotal]);

$matchId = $pdo->lastInsertId();

jsonResponse([
    "success" => true,
    "match" => [
        "id" => (int)$matchId,
        "team1_id" => $team1_id,
        "team2_id" => $team2_id,
        "stadium_id" => $stadiumId,
        "match_date" => $matchDate,
        "status" => "SCHEDULED"
    ]
], 201);
