<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: OPTIONS, GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/../vendor/autoload.php';

$dotenvFile = __DIR__ . '/../.env';
if (file_exists($dotenvFile)) {
    $lines = file($dotenvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($name, $value) = explode('=', $line, 2);
        $_ENV[trim($name)] = trim($value, '"\'');
    }
}

use App\Router;

$router = new Router();

// Routes d'authentification
$router->post('/api/register', 'App\Controllers\AuthController', 'register');
$router->post('/api/login', 'App\Controllers\AuthController', 'login');
$router->post('/api/forgot-password', 'App\Controllers\PasswordController', 'forgotPassword');
$router->post('/api/reset-password', 'App\Controllers\PasswordController', 'resetPassword');
$router->post('/api/change-password', 'App\Controllers\AuthController', 'changePassword');

// Routes profil
$router->get('/api/profil', 'App\Controllers\AuthController', 'getProfil');
$router->post('/api/profil/update', 'App\Controllers\AuthController', 'updateProfil');

// Routes réservations
$router->post('/api/reservations', 'App\Controllers\ReservationController', 'create');
$router->get('/api/reservations', 'App\Controllers\ReservationController', 'index');
$router->post('/api/reservations/cancel', 'App\Controllers\ReservationController', 'cancel');

// Routes utilisateurs (admin)
$router->get('/api/users', 'App\Controllers\UserController', 'index');
$router->post('/api/users/role', 'App\Controllers\UserController', 'updateRole');
$router->post('/api/users/delete', 'App\Controllers\UserController', 'delete');

// Routes produits
$router->get('/api/produits', 'App\Controllers\ProduitsController', 'index');
$router->get('/api/produit', 'App\Controllers\ProduitsController', 'show');

$router->get('/api/ping', 'App\Controllers\Controller', 'ping');

$uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

$router->dispatch($uri, $method);