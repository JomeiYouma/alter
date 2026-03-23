<?php
namespace App\Middleware;

use App\Config\JWT;

class AuthMiddleware {
    public static function checkToken() {
        
        // Lire le token depuis plusieurs sources (Apache bloque parfois HTTP_AUTHORIZATION)
        $authHeader = null;

        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
        } elseif (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            if (isset($headers['Authorization'])) {
                $authHeader = $headers['Authorization'];
            }
        }

        if (!$authHeader) {
            http_response_code(401);
            echo json_encode(['error' => 'No token provided.']);
            exit;
        }

        $tokenStr = trim($authHeader);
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
        return $payload;
    }
}