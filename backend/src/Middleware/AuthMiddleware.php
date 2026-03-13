<?php
namespace App\Middleware;

use App\Config\JWT;

class AuthMiddleware {
    public static function checkToken() {
        if(!isset($_SERVER['HTTP_AUTHORIZATION'])) {
            http_response_code(401);
            echo json_encode(['error' => 'No token provided.']);
            exit;
        }

        $tokenStr = trim($_SERVER['HTTP_AUTHORIZATION']);
        if (!preg_match('/Bearer\s(\S+)/', $tokenStr, $matches)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid token format.']);
            exit;
        }

        $token = $matches[1];
        $jwt = new JWT();
        $secret = $_ENV['JWT_SECRET'] ?? 'YOUR_SUPER_SECRET_KEY_ALTER_2026_AKIRA';

        if (!$jwt->isValid($token)) {
            http_response_code(401);
            echo json_encode(['error' => 'Malformed token.']);
            exit;
        }

        if (!$jwt->check($token, $secret)) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid token signature.']);
            exit;
        }

        if ($jwt->isExpired($token)) {
            http_response_code(401);
            echo json_encode(['error' => 'Token expired.']);
            exit;
        }

        $payload = $jwt->getPayload($token);
        return $payload; // Return payload array (e.g. ['email' => '...', 'role' => '...'])
    }
}
