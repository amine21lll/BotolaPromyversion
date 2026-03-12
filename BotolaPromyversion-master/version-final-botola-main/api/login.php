<?php
require_once __DIR__ . '/config.php';

$data = getPostData();

if (!isset($data['email']) || !isset($data['password'])) {
    jsonResponse(["success" => false, "error" => "Champs requis: email, password"], 400);
}

$email = trim($data['email']);
$password = $data['password'];

$stmt = $pdo->prepare("SELECT id, name, email, password, role, created_at FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    jsonResponse(["success" => false, "error" => "Email ou mot de passe incorrect"], 401);
}

// Remove password from response
unset($user['password']);
$user['id'] = (int)$user['id'];

jsonResponse([
    "success" => true,
    "user" => $user
]);
