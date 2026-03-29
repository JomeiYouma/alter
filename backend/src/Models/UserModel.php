<?php
namespace App\Models;

use PDO;

class UserModel extends Model {
    protected string $table = 'users';

    public function findByEmail(string $email): array|false {
        $stmt = $this->conn->prepare(
            "SELECT id, email, password, role, nom, prenom, photo FROM {$this->table} WHERE email = :email"
        );
        $stmt->execute(['email' => $email]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function emailExists(string $email): bool {
        $stmt = $this->conn->prepare("SELECT id FROM {$this->table} WHERE email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->rowCount() > 0;
    }

    public function create(string $email, string $password, ?string $nom, ?string $prenom): bool {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (email, password, nom, prenom) VALUES (:email, :password, :nom, :prenom)"
        );
        return $stmt->execute(['email' => $email, 'password' => $password, 'nom' => $nom, 'prenom' => $prenom]);
    }

    public function updatePassword(string $email, string $hashedPassword): bool {
        $stmt = $this->conn->prepare("UPDATE {$this->table} SET password = :password WHERE email = :email");
        return $stmt->execute(['password' => $hashedPassword, 'email' => $email]);
    }

    public function updateRole(int $id, string $role): bool {
        $stmt = $this->conn->prepare("UPDATE {$this->table} SET role = :role WHERE id = :id");
        return $stmt->execute(['role' => $role, 'id' => $id]);
    }

    public function updateProfil(string $email, array $fields, array $params): bool {
        $params['email'] = $email;
        $sql  = "UPDATE {$this->table} SET " . implode(', ', $fields) . " WHERE email = :email";
        $stmt = $this->conn->prepare($sql);
        return $stmt->execute($params);
    }

    public function getProfil(string $email): array|false {
        $stmt = $this->conn->prepare(
            "SELECT email, role, nom, prenom, photo FROM {$this->table} WHERE email = :email"
        );
        $stmt->execute(['email' => $email]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getAllPublic(): array {
        $stmt = $this->conn->prepare(
            "SELECT id, email, role, nom, prenom, created_at FROM {$this->table} ORDER BY created_at DESC"
        );
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function deleteByEmail(string $email): bool {
        $stmt = $this->conn->prepare("DELETE FROM {$this->table} WHERE email = :email");
        return $stmt->execute(['email' => $email]);
    }
}
