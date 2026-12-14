<?php
namespace App\Middleware;

use App\Config\JWT;

class AuthMiddleware {
    public static function checkToken(): array {

        // ── Read the Authorization header ────────────────────────────────────
        // Depending on the config Apache may drop HTTP_AUTHORIZATION, so try all three sources
        $authHeader = null;

        if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
        } elseif (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            if (!empty($headers['Authorization'])) {
                $authHeader = $headers['Authorization'];
            }
        }

        if (!$authHeader) {
            http_response_code(401);
            echo json_encode(['error' => 'Token manquant.']);
            exit;
        }

        if (!preg_match('/^Bearer\s(\S+)$/i', trim($authHeader), $matches)) {
            http_response_code(400);
            echo json_encode(['error' => 'Format du token invalide.']);
            exit;
        }

        $token  = $matches[1];
        $jwt    = new JWT();
        $secret = $_ENV['JWT_SECRET']; // Guaranteed non-empty by index.php

        if (!$jwt->isValid($token)) {
            http_response_code(401);
            echo json_encode(['error' => 'Token malformé.']);
            exit;
        }

        if (!$jwt->check($token, $secret)) {
            http_response_code(401);
            echo json_encode(['error' => 'Signature du token invalide.']);
            exit;
        }

        if ($jwt->isExpired($token)) {
            http_response_code(401);
            echo json_encode(['error' => 'Token expiré.']);
            exit;
        }

        return $jwt->getPayload($token);
    }
}