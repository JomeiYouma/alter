<?php
namespace App\Controllers;

use App\Models\User;
use App\Config\JWT;
use PDO;

class AuthController extends Controller {

    public function register() {
        $data = $this->getPostData();
        if (!isset($data['email']) || !isset($data['password'])) {
            $this->jsonResponse(['error' => 'Email and password required'], 400);
        }

        $email = htmlspecialchars(strip_tags($data['email']));
        $password = password_hash($data['password'], PASSWORD_BCRYPT);

        $userModel = new User();

        // Check if user exists
        if ($userModel->emailExists($email)) {
            $this->jsonResponse(['error' => 'Email already exists'], 409);
        }

        if ($userModel->create($email, $password)) {
            $this->jsonResponse(['message' => 'User registered successfully'], 201);
        } else {
            $this->jsonResponse(['error' => 'Failed to register user'], 500);
        }
    }

    public function login() {
        $data = $this->getPostData();
        if (!isset($data['email']) || !isset($data['password'])) {
            $this->jsonResponse(['error' => 'Email and password required'], 400);
        }

        $email = htmlspecialchars(strip_tags($data['email']));
        $userModel = new User();
        
        $user = $userModel->findByEmail($email);
        
        if ($user) {
            if (password_verify($data['password'], $user['password'])) {
                $jwt = new JWT();
                $header = ['typ' => 'JWT', 'alg' => 'HS256'];
                $payload = ['email' => $user['email'], 'role' => $user['role']];
                $secret = $_ENV['JWT_SECRET'] ?? 'YOUR_SUPER_SECRET_KEY_ALTER_2026_AKIRA';
                
                // 1 day validity (86400s)
                $token = $jwt->generate($header, $payload, $secret, 86400);
                
                $this->jsonResponse(['message' => 'Login successful', 'token' => $token]);
            }
        }
        
        $this->jsonResponse(['error' => 'Invalid credentials'], 401);
    }
}
