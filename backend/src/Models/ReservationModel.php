<?php
namespace App\Models;

use PDO;

class ReservationModel extends Model {
    protected string $table = 'reservations';

    public function create(string $email, int $places, string $date, string $time, float $totalPrix): int|false {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (user_email, places, reservation_date, reservation_time, total_prix)
             VALUES (:email, :places, :date, :time, :total_prix)"
        );
        if (!$stmt->execute([
            'email'      => $email,
            'places'     => $places,
            'date'       => $date,
            'time'       => $time,
            'total_prix' => $totalPrix,
        ])) {
            return false;
        }
        return (int)$this->conn->lastInsertId();
    }

    public function findAllByEmail(string $email): array {
        $stmt = $this->conn->prepare(
            "SELECT * FROM {$this->table} WHERE user_email = :email ORDER BY id DESC"
        );
        $stmt->execute(['email' => $email]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findAllAdmin(): array {
        $stmt = $this->conn->prepare("SELECT * FROM {$this->table} ORDER BY id DESC");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findByIdWithOwner(int $id): array|false {
        $stmt = $this->conn->prepare(
            "SELECT * FROM {$this->table} WHERE id = :id"
        );
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function cancel(int $id): bool {
        $stmt = $this->conn->prepare("UPDATE {$this->table} SET annulation = TRUE WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }

    public function deleteByEmail(string $email): bool {
        $stmt = $this->conn->prepare("DELETE FROM {$this->table} WHERE user_email = :email");
        return $stmt->execute(['email' => $email]);
    }
}
