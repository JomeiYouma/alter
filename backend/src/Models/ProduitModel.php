<?php
namespace App\Models;

use PDO;

class ProduitModel extends Model {
    protected string $table = 'produits';

    public function findAll(string $orderBy = 'created_at DESC'): array {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} ORDER BY {$orderBy}");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findById(int $id): array|false {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function findVariants(int $productId): array {
        $stmt = $this->conn->prepare(
            "SELECT couleur, image_url FROM product_variants WHERE product_id = :id ORDER BY id ASC"
        );
        $stmt->execute(['id' => $productId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
