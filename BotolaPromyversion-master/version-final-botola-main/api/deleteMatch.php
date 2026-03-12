<?php
require_once __DIR__ . '/config.php';

$matchId = null;

if (isset($_GET['id'])) {
    $matchId = (int)$_GET['id'];
} else {
    $data = getPostData();
    if (isset($data['id'])) {
        $matchId = (int)$data['id'];
    }
}

if (!$matchId) {
    jsonResponse(["success" => false, "error" => "Match ID requis"], 400);
}

// Check if match exists
$stmt = $pdo->prepare("SELECT id FROM matches WHERE id = ?");
$stmt->execute([$matchId]);
if (!$stmt->fetch()) {
    jsonResponse(["success" => false, "error" => "Match introuvable"], 404);
}

// Delete match (cascades to tickets)
$stmt = $pdo->prepare("DELETE FROM matches WHERE id = ?");
$stmt->execute([$matchId]);

jsonResponse(["success" => true, "message" => "Match supprimé avec succès"]);
