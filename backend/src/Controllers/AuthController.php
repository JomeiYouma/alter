<?php
namespace App\Controllers;

use App\Config\Database;
use App\Config\JWT;
use App\Middleware\AuthMiddleware;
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

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $this->jsonResponse(['error' => 'Email invalide'], 400);
        }

        if (strlen($data['password']) < 6) {
            $this->jsonResponse(['error' => 'Mot de passe trop court (6 caractères minimum)'], 400);
        }

        $email    = strtolower(trim($data['email']));
        $password = password_hash($data['password'], PASSWORD_BCRYPT);
        $nom      = isset($data['nom'])    ? strtoupper(htmlspecialchars(strip_tags($data['nom'])))    : null;
        $prenom   = isset($data['prenom']) ? htmlspecialchars(strip_tags($data['prenom']))              : null;

        $checkStmt = $this->conn->prepare("SELECT id FROM users WHERE email = :email");
        $checkStmt->execute(['email' => $email]);
        if ($checkStmt->rowCount() > 0) {
            $this->jsonResponse(['error' => 'Email already exists'], 409);
        }

        $stmt = $this->conn->prepare(
            "INSERT INTO users (email, password, nom, prenom) VALUES (:email, :password, :nom, :prenom)"
        );
        if ($stmt->execute(['email' => $email, 'password' => $password, 'nom' => $nom, 'prenom' => $prenom])) {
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

        $email = strtolower(trim($data['email']));

        // On récupère toujours un hash (même si l'email n'existe pas) pour
        // éviter le timing attack : password_verify prend le même temps dans tous les cas
        $stmt = $this->conn->prepare(
            "SELECT email, password, role, nom, prenom, photo FROM users WHERE email = :email"
        );
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        // Hash factice pour égaliser le temps de réponse si l'email est inconnu
        $hashToVerify = $user ? $user['password'] : '$2y$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ012345';
        $passwordOk   = password_verify($data['password'], $hashToVerify);

        if (!$user || !$passwordOk) {
            $this->jsonResponse(['error' => 'Invalid credentials'], 401);
        }

        $jwt     = new JWT();
        $secret  = $_ENV['JWT_SECRET']; // Garanti non-vide par index.php
        $header  = ['typ' => 'JWT', 'alg' => 'HS256'];
        $payload = ['email' => $user['email'], 'role' => $user['role']];
        $token   = $jwt->generate($header, $payload, $secret, 86400);

        $this->jsonResponse([
            'message' => 'Login successful',
            'token'   => $token,
            'role'    => $user['role'],
            'nom'     => $user['nom'],
            'prenom'  => $user['prenom'],
            'photo'   => $user['photo'],
        ]);
    }

    public function changePassword() {
        $payload = AuthMiddleware::checkToken();
        $data    = $this->getPostData();

        if (!isset($data['password'])) {
            $this->jsonResponse(['error' => 'Nouveau mot de passe requis'], 400);
        }
        if (strlen($data['password']) < 6) {
            $this->jsonResponse(['error' => 'Minimum 6 caractères'], 400);
        }

        $password = password_hash($data['password'], PASSWORD_BCRYPT);
        $stmt     = $this->conn->prepare("UPDATE users SET password = :password WHERE email = :email");

        if ($stmt->execute(['password' => $password, 'email' => $payload['email']])) {
            $this->jsonResponse(['message' => 'Mot de passe mis à jour avec succès']);
        } else {
            $this->jsonResponse(['error' => 'Erreur lors de la mise à jour'], 500);
        }
    }

    public function updateProfil() {
        $payload  = AuthMiddleware::checkToken();
        $fields   = [];
        $params   = ['email' => $payload['email']];
        $photoPath = null;

        $nom    = isset($_POST['nom'])    ? strtoupper(htmlspecialchars(strip_tags($_POST['nom'])))    : null;
        $prenom = isset($_POST['prenom']) ? htmlspecialchars(strip_tags($_POST['prenom']))              : null;

        // ── Upload photo ──────────────────────────────────────────────────────
        if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = __DIR__ . '/../../public/uploads/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            $ext     = strtolower(pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION));
            $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

            if (!in_array($ext, $allowed)) {
                $this->jsonResponse(['error' => 'Format de photo non autorisé'], 400);
            }

            // Vérification MIME réelle (pas seulement l'extension)
            $finfo    = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $_FILES['photo']['tmp_name']);
            finfo_close($finfo);
            $allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!in_array($mimeType, $allowedMimes)) {
                $this->jsonResponse(['error' => 'Type de fichier non autorisé'], 400);
            }

            $filename  = uniqid('photo_', true) . '.' . $ext;
            move_uploaded_file($_FILES['photo']['tmp_name'], $uploadDir . $filename);
            $basePath  = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
            $photoPath = $basePath . '/uploads/' . $filename;
        }

        // ── Construction des champs à mettre à jour ───────────────────────────
        if ($nom    !== null) { $fields[] = 'nom = :nom';       $params['nom']    = $nom; }
        if ($prenom !== null) { $fields[] = 'prenom = :prenom'; $params['prenom'] = $prenom; }

        // remove_photo prioritaire sur un éventuel upload simultané
        if (isset($_POST['remove_photo']) && $_POST['remove_photo'] === '1') {
            $fields[]         = 'photo = :photo';
            $params['photo']  = null;
        } elseif ($photoPath !== null) {
            $fields[]         = 'photo = :photo';
            $params['photo']  = $photoPath;
        }

        if (empty($fields)) {
            $this->jsonResponse(['error' => 'Aucune donnée à mettre à jour'], 400);
        }

        $sql  = "UPDATE users SET " . implode(', ', $fields) . " WHERE email = :email";
        $stmt = $this->conn->prepare($sql);

        if ($stmt->execute($params)) {
            $stmt2 = $this->conn->prepare("SELECT nom, prenom, photo FROM users WHERE email = :email");
            $stmt2->execute(['email' => $payload['email']]);
            $user = $stmt2->fetch(PDO::FETCH_ASSOC);
            $this->jsonResponse(['message' => 'Profil mis à jour', 'user' => $user]);
        } else {
            $this->jsonResponse(['error' => 'Erreur lors de la mise à jour'], 500);
        }
    }

    public function getProfil() {
        $payload = AuthMiddleware::checkToken();

        $stmt = $this->conn->prepare("SELECT email, role, nom, prenom, photo FROM users WHERE email = :email");
        $stmt->execute(['email' => $payload['email']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            $this->jsonResponse(['user' => $user]);
        } else {
            $this->jsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }
    }
}