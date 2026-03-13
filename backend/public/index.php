<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: OPTIONS,GET,POST,PUT,DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../vendor/autoload.php';

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = explode('/', $uri);
$method = $_SERVER["REQUEST_METHOD"];

// Route basique pour tester l'API
if ($uri[1] === 'api') {
    if (isset($uri[2]) && $uri[2] === 'ping') {
        echo json_encode(["message" => "pong", "status" => "success"]);
        exit();
    }
}

echo json_encode(["message" => "Bienvenue sur l'API Alter", "status" => "success"]);
