<?php
require_once __DIR__ . '/config.php';

$data = getPostData();

if (!isset($data['user_id']) || !isset($data['match_id']) || !isset($data['zone'])) {
    jsonResponse(["success" => false, "error" => "Champs requis: user_id, match_id, zone"], 400);
}

$userId = (int)$data['user_id'];
$matchId = (int)$data['match_id'];
$zone = $data['zone'];
$quantity = isset($data['quantity']) ? (int)$data['quantity'] : 1;

// Get match info and check availability
$stmt = $pdo->prepare("SELECT available_seats, price_vip, price_tribune, price_populaire FROM matches WHERE id = ?");
$stmt->execute([$matchId]);
$match = $stmt->fetch();

if (!$match) {
    jsonResponse(["success" => false, "error" => "Match introuvable"], 404);
}

if ($match['available_seats'] < $quantity) {
    jsonResponse(["success" => false, "error" => "Pas assez de places disponibles"], 400);
}

// Calculate price
$prices = [
    'VIP' => (float)$match['price_vip'],
    'TRIBUNE' => (float)$match['price_tribune'],
    'POPULAIRE' => (float)$match['price_populaire'],
];
$unitPrice = $prices[$zone] ?? $prices['TRIBUNE'];
$totalPrice = $unitPrice * $quantity;

// Generate seat number and QR code
$seatNumber = strtoupper(substr($zone, 0, 1)) . '-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
$ticketCode = 'BTK-' . date('Y') . '-' . str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT) . '-' . str_pad(rand(0, 999), 3, '0', STR_PAD_LEFT);
$qrData = "BOTOLA-TICKET:$ticketCode|MATCH:$matchId|ZONE:$zone|QTY:$quantity|SEAT:$seatNumber";

try {
    $pdo->beginTransaction();

    // Insert ticket
    $stmt = $pdo->prepare("
        INSERT INTO tickets (user_id, match_id, seat_number, zone, quantity, total_price, qr_code, booking_date) 
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$userId, $matchId, $seatNumber, $zone, $quantity, $totalPrice, $qrData]);
    $ticketId = $pdo->lastInsertId();

    // Decrement available seats
    $stmt = $pdo->prepare("UPDATE matches SET available_seats = available_seats - ? WHERE id = ?");
    $stmt->execute([$quantity, $matchId]);

    $pdo->commit();

    jsonResponse([
        "success" => true,
        "ticket" => [
            "id" => (int)$ticketId,
            "ticket_code" => $ticketCode,
            "user_id" => $userId,
            "match_id" => $matchId,
            "seat_number" => $seatNumber,
            "zone" => $zone,
            "quantity" => $quantity,
            "total_price" => $totalPrice,
            "qr_code" => $qrData,
            "booking_date" => date('Y-m-d H:i:s')
        ]
    ], 201);

} catch (Exception $e) {
    $pdo->rollBack();
    jsonResponse(["success" => false, "error" => "Erreur lors de la réservation: " . $e->getMessage()], 500);
}
