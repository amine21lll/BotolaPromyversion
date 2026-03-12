<?php
require_once __DIR__ . '/config.php';

$stmt = $pdo->query("SELECT id, name, short_name, city, logo, color1, color2 FROM teams ORDER BY id");
$teams = $stmt->fetchAll();

foreach ($teams as &$team) {
    $team['id'] = (int)$team['id'];
}

jsonResponse(["success" => true, "teams" => $teams]);
