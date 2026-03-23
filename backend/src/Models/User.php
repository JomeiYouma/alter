<?php
namespace App\Models;

use App\Config\Database;
use PDO;

class User {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function findByEmail($email) {
        $stmt = $this->conn->prepare("SELECT id, email, password, role, nom, prenom, photo FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function create($email, $password, $nom = null, $prenom = null) {
        $stmt = $this->conn->prepare("INSERT INTO users (email, password, nom, prenom) VALUES (:email, :password, :nom, :prenom)");
        return $stmt->execute([
            'email' => $email,
            'password' => $password,
            'nom' => $nom,
            'prenom' => $prenom
        ]);
    }

    public function emailExists($email) {
        $stmt = $this->conn->prepare("SELECT id FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->rowCount() > 0;
    }
}
