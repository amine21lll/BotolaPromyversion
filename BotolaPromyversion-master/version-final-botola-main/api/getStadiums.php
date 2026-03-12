<?php
require_once __DIR__ . '/config.php';

$stmt = $pdo->query("SELECT id, name, city, capacity, image, description FROM stadiums ORDER BY id");
$stadiums = $stmt->fetchAll();

foreach ($stadiums as &$stadium) {
    $stadium['id'] = (int)$stadium['id'];
    $stadium['capacity'] = (int)$stadium['capacity'];
}

jsonResponse(["success" => true, "stadiums" => $stadiums]);
