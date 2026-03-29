<?php
namespace App\Models;

use App\Config\Database;
use PDO;

abstract class Model {
    protected PDO $conn;
    protected string $table;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function findById(int $id): array|false {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function findAll(string $orderBy = 'id DESC'): array {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} ORDER BY {$orderBy}");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function deleteById(int $id): bool {
        $stmt = $this->conn->prepare("DELETE FROM {$this->table} WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
