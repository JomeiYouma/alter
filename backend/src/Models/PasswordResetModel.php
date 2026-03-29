<?php
namespace App\Models;

use PDO;

class PasswordResetModel extends Model {
    protected string $table = 'password_resets';

    public function findByToken(string $token): array|false {
        $stmt = $this->conn->prepare(
            "SELECT email, created_at FROM {$this->table} WHERE token = :token"
        );
        $stmt->execute(['token' => $token]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function deleteByEmail(string $email): void {
        $this->conn->prepare("DELETE FROM {$this->table} WHERE email = :email")->execute(['email' => $email]);
    }

    public function deleteByToken(string $token): void {
        $this->conn->prepare("DELETE FROM {$this->table} WHERE token = :token")->execute(['token' => $token]);
    }

    public function create(string $email, string $token): bool {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (email, token) VALUES (:email, :token)"
        );
        return $stmt->execute(['email' => $email, 'token' => $token]);
    }

    public function isExpired(string $createdAt, int $ttlSeconds = 3600): bool {
        return time() - strtotime($createdAt) > $ttlSeconds;
    }
}
