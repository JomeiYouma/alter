<?php

// ── Load .env (done early for FRONT_URL / JWT_SECRET / SMTP) ─────────────────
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

// ── CORS ──────────────────────────────────────────────────────────────────────
// Dev: usual local ports
// Prod: hardcoded domain + FRONT_URL from .env (belt and braces)
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://alter-exposition.fr',
    'http://www.alter-exposition.fr',
    'https://alter-exposition.fr',
    'https://www.alter-exposition.fr',
];

$frontUrl = trim($_ENV['FRONT_URL'] ?? '');
if ($frontUrl !== '') {
    $cleanFrontUrl = rtrim($frontUrl, '/');
    if (!in_array($cleanFrontUrl, $allowedOrigins)) {
        $allowedOrigins[] = $cleanFrontUrl;
    }
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin === '') {
    // Same-origin request (no Origin header): let it through without CORS headers
} elseif (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Vary: Origin");
} else {
    // Unknown origin: reject explicitly with a JSON body instead of failing silently
    http_response_code(403);
    echo json_encode(['error' => 'Origine non autorisée', 'origin' => $origin]);
    exit;
}

header("Access-Control-Allow-Methods: OPTIONS, GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/../vendor/autoload.php';

// ── JWT_SECRET is mandatory ───────────────────────────────────────────────────
if (empty($_ENV['JWT_SECRET'])) {
    http_response_code(500);
    echo json_encode(['error' => 'Configuration serveur manquante (JWT_SECRET)']);
    exit;
}

use App\Router;

$router = new Router();

// Public routes (no JWT)
$router->post('/api/register',        'App\Controllers\AuthController',     'register');
$router->post('/api/login',           'App\Controllers\AuthController',     'login');
$router->post('/api/forgot-password', 'App\Controllers\PasswordController', 'forgotPassword');
$router->post('/api/reset-password',  'App\Controllers\PasswordController', 'resetPassword');

// Public product routes
$router->get('/api/produits', 'App\Controllers\ProduitsController', 'index');
$router->get('/api/produit',  'App\Controllers\ProduitsController', 'show');
$router->get('/api/produit/variants', 'App\Controllers\ProduitsController', 'getVariants');

// Protected routes (JWT required, checked in each controller)
$router->post('/api/change-password',   'App\Controllers\AuthController',      'changePassword');
$router->get('/api/profil',             'App\Controllers\AuthController',      'getProfil');
$router->post('/api/profil/update',     'App\Controllers\AuthController',      'updateProfil');
$router->post('/api/reservations',      'App\Controllers\ReservationController','create');
$router->get('/api/reservations',       'App\Controllers\ReservationController','index');
$router->post('/api/reservations/cancel','App\Controllers\ReservationController','cancel');

// Shop order routes (token or guest_email)
$router->post('/api/commandes', 'App\Controllers\CommandeController', 'create');
$router->get('/api/commandes',  'App\Controllers\CommandeController', 'index');

// Admin routes (JWT + admin role, checked in each controller)
$router->get('/api/users',         'App\Controllers\UserController', 'index');
$router->post('/api/users/role',   'App\Controllers\UserController', 'updateRole');
$router->post('/api/users/delete', 'App\Controllers\UserController', 'delete');

// Time-slot availability
$router->get('/api/disponibilites', 'App\Controllers\DisponibilitesController', 'getDisponibilites');

// Ping
$router->get('/api/ping', 'App\Controllers\Controller', 'ping');

$router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);