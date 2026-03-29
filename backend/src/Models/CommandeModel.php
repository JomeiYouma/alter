<?php
namespace App\Models;

use PDO;

class CommandeModel extends Model {
    protected string $table = 'commandes';

    public function create(string $email, float $total): int|false {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (user_email, total_prix, statut)
             VALUES (:email, :total, 'EN_ATTENTE')"
        );
        if (!$stmt->execute(['email' => $email, 'total' => $total])) {
            return false;
        }
        return (int)$this->conn->lastInsertId();
    }

    public function findAllAdmin(): array {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} ORDER BY id DESC");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findAllByEmail(string $email): array {
        $stmt = $this->conn->prepare(
            "SELECT * FROM {$this->table} WHERE user_email = :email ORDER BY id DESC"
        );
        $stmt->execute(['email' => $email]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
