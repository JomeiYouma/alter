<?php
namespace App\Models;

use PDO;

class BilletModel extends Model {
    protected string $table = 'billets';

    public function createForReservation(int $reservationId, string $type, float $prix, ?string $numero): bool {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (reservation_id, type_billet, quantite, prix_unitaire, numero_billet)
             VALUES (:rid, :type, 1, :prix, :num)"
        );
        return $stmt->execute([
            'rid'  => $reservationId,
            'type' => $type,
            'prix' => $prix,
            'num'  => $numero,
        ]);
    }

    public function findByReservationId(int $reservationId): array {
        $stmt = $this->conn->prepare(
            "SELECT * FROM {$this->table} WHERE reservation_id = :id ORDER BY id ASC"
        );
        $stmt->execute(['id' => $reservationId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
