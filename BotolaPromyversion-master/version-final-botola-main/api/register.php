<?php
require_once __DIR__ . '/config.php';

$data = getPostData();

if (!isset($data['name']) || !isset($data['email']) || !isset($data['password'])) {
    jsonResponse(["success" => false, "error" => "Champs requis: name, email, password"], 400);
}

$name = trim($data['name']);
$email = trim($data['email']);
$password = $data['password'];

if (strlen($password) < 6) {
    jsonResponse(["success" => false, "error" => "Le mot de passe doit contenir au moins 6 caractères"], 400);
}

// Check if email already exists
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    jsonResponse(["success" => false, "error" => "Cet email est déjà utilisé"], 409);
}

// Hash password and insert
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')");
$stmt->execute([$name, $email, $hashedPassword]);

$userId = $pdo->lastInsertId();

jsonResponse([
    "success" => true,
    "user" => [
        "id" => (int)$userId,
        "name" => $name,
        "email" => $email,
        "role" => "user"
    ]
], 201);
