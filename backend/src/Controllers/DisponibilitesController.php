<?php

namespace App\Controllers;

class DisponibilitesController extends Controller
{
    public function getDisponibilites(): void
    {
        $date = $_GET['date'] ?? '';

        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !strtotime($date)) {
            $this->jsonResponse(['error' => 'Paramètre date invalide (format attendu : YYYY-MM-DD)'], 400);
            return;
        }

        try {
            $pdo = $this->db->getConnection();

            $sql = "
                SELECT
                    DATE_FORMAT(c.heure, '%H:%i') AS heure,
                    c.capacite,
                    COALESCE(SUM(b.quantite), 0)                               AS reservees,
                    c.capacite - COALESCE(SUM(b.quantite), 0)                  AS disponibles,
                    IF(c.capacite - COALESCE(SUM(b.quantite), 0) <= 0, 1, 0)  AS complet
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

            $stmt = $pdo->prepare($sql);
            $stmt->execute([':date' => $date]);
            $creneaux = $stmt->fetchAll(\PDO::FETCH_ASSOC);

            foreach ($creneaux as &$row) {
                $row['capacite']    = (int) $row['capacite'];
                $row['reservees']   = (int) $row['reservees'];
                $row['disponibles'] = (int) $row['disponibles'];
                $row['complet']     = (bool) $row['complet'];
            }

            $this->jsonResponse($creneaux);

        } catch (\PDOException $e) {
            $this->jsonResponse(['error' => 'Erreur serveur'], 500);
        }
    }
}
