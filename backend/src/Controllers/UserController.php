<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;

class UserController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function index() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $stmt = $this->conn->prepare(
            "SELECT id, email, role, nom, prenom, created_at FROM users ORDER BY created_at DESC"
        );
        $stmt->execute();
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $this->jsonResponse(['users' => $users]);
    }

    public function updateRole() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $data = $this->getPostData();
        if (!isset($data['id']) || !isset($data['role'])) {
            $this->jsonResponse(['error' => 'ID et rôle requis'], 400);
        }
        if (!in_array($data['role'], ['user', 'admin'], true)) {
            $this->jsonResponse(['error' => 'Rôle invalide'], 400);
        }

        $stmt = $this->conn->prepare("UPDATE users SET role = :role WHERE id = :id");
        if ($stmt->execute(['role' => $data['role'], 'id' => (int)$data['id']])) {
            $this->jsonResponse(['message' => 'Rôle mis à jour']);
        } else {
            $this->jsonResponse(['error' => 'Erreur mise à jour'], 500);
        }
    }

    public function delete() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $data = $this->getPostData();
        if (!isset($data['id'])) {
            $this->jsonResponse(['error' => 'ID requis'], 400);
        }

        $id = (int)$data['id'];

        // Récupérer l'email avant suppression
        $stmt = $this->conn->prepare("SELECT email FROM users WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            $this->jsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }

        // Empêcher l'admin de se supprimer lui-même
        if ($user['email'] === $payload['email']) {
            $this->jsonResponse(['error' => 'Vous ne pouvez pas supprimer votre propre compte'], 400);
        }

        // Suppression des réservations via user_email (cohérent avec ReservationController)
        $stmtResa = $this->conn->prepare("DELETE FROM reservations WHERE user_email = :email");
        $stmtResa->execute(['email' => $user['email']]);

        $stmtDel = $this->conn->prepare("DELETE FROM users WHERE id = :id");
        if ($stmtDel->execute(['id' => $id])) {
            $this->jsonResponse(['message' => 'Utilisateur et ses réservations supprimés']);
        } else {
            $this->jsonResponse(['error' => 'Erreur suppression'], 500);
        }
    }
}