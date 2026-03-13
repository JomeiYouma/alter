<?php
namespace App\Controllers;

use App\Config\Database;
use App\Config\JWT;
use PDO;

class AuthController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function register() {
        $data = $this->getPostData();
        if (!isset($data['email']) || !isset($data['password'])) {
            $this->jsonResponse(['error' => 'Email and password required'], 400);
        }

        $email = htmlspecialchars(strip_tags($data['email']));
        $password = password_hash($data['password'], PASSWORD_BCRYPT);

        // Check if user exists
        $checkStmt = $this->conn->prepare("SELECT id FROM users WHERE email = :email");
        $checkStmt->execute(['email' => $email]);
        if ($checkStmt->rowCount() > 0) {
            $this->jsonResponse(['error' => 'Email already exists'], 409);
        }

        $stmt = $this->conn->prepare("INSERT INTO users (email, password) VALUES (:email, :password)");
        if ($stmt->execute(['email' => $email, 'password' => $password])) {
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
        
        $stmt = $this->conn->prepare("SELECT email, password, role FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        
        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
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
