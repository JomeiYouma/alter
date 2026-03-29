<?php
namespace App\Models;

use PDO;

class CreneauModel extends Model {
    protected string $table = 'creneaux';

    public function getDisponibilitesByDate(string $date): array {
        $sql = "
            SELECT
                DATE_FORMAT(c.heure, '%H:%i')                                AS heure,
                c.capacite,
                COALESCE(SUM(b.quantite), 0)                                 AS reservees,
                c.capacite - COALESCE(SUM(b.quantite), 0)                   AS disponibles,
                IF(c.capacite - COALESCE(SUM(b.quantite), 0) <= 0, 1, 0)    AS complet
            FROM creneaux c
            LEFT JOIN reservations r
                ON TIME(r.reservation_time) = c.heure
                AND r.reservation_date = :date
                AND r.annulation = 0
            LEFT JOIN billets b
                ON b.reservation_id = r.id
            WHERE c.actif = 1
            GROUP BY c.id, c.heure, c.capacite
            ORDER BY c.heure ASC
        ";

        $stmt = $this->conn->prepare($sql);
        $stmt->execute([':date' => $date]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
