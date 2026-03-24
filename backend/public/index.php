<?php

// ── CORS ──────────────────────────────────────────────────────────────────────
// En dev on accepte localhost:5173, en prod remplace par ton domaine réel
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    // 'https://ton-domaine.fr', // ← décommenter en prod
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Vary: Origin");
}

header("Access-Control-Allow-Methods: OPTIONS, GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/../vendor/autoload.php';

// ── Chargement .env ───────────────────────────────────────────────────────────
$dotenvFile = __DIR__ . '/../.env';
if (file_exists($dotenvFile)) {
    $lines = file($dotenvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') === false) continue;
        [$name, $value] = explode('=', $line, 2);
        $_ENV[trim($name)] = trim($value, '"\'');
    }
}

// ── Vérification JWT_SECRET obligatoire ───────────────────────────────────────
if (empty($_ENV['JWT_SECRET'])) {
    http_response_code(500);
    echo json_encode(['error' => 'Configuration serveur manquante (JWT_SECRET)']);
    exit;
}

use App\Router;

$router = new Router();

// Routes publiques (sans JWT)
$router->post('/api/register',        'App\Controllers\AuthController',     'register');
$router->post('/api/login',           'App\Controllers\AuthController',     'login');
$router->post('/api/forgot-password', 'App\Controllers\PasswordController', 'forgotPassword');
$router->post('/api/reset-password',  'App\Controllers\PasswordController', 'resetPassword');

// Routes produits publiques
$router->get('/api/produits', 'App\Controllers\ProduitsController', 'index');
$router->get('/api/produit',  'App\Controllers\ProduitsController', 'show');

// Routes protégées (JWT requis — vérifié dans chaque controller)
$router->post('/api/change-password',   'App\Controllers\AuthController',      'changePassword');
$router->get('/api/profil',             'App\Controllers\AuthController',      'getProfil');
$router->post('/api/profil/update',     'App\Controllers\AuthController',      'updateProfil');
$router->post('/api/reservations',      'App\Controllers\ReservationController','create');
$router->get('/api/reservations',       'App\Controllers\ReservationController','index');
$router->post('/api/reservations/cancel','App\Controllers\ReservationController','cancel');

// Routes admin (JWT + rôle admin — vérifié dans chaque controller)
$router->get('/api/users',         'App\Controllers\UserController', 'index');
$router->post('/api/users/role',   'App\Controllers\UserController', 'updateRole');
$router->post('/api/users/delete', 'App\Controllers\UserController', 'delete');

// Route disponibilités
$router->get('/api/disponibilites', 'App\Controllers\DisponibilitesController', 'getDisponibilites');

// Ping
$router->get('/api/ping', 'App\Controllers\Controller', 'ping');

$router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);