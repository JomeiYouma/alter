<?php
namespace App\Controllers;

use App\Models\CreneauModel;

class DisponibilitesController extends Controller {
    private CreneauModel $creneauModel;

    public function __construct() {
        $this->creneauModel = new CreneauModel();
    }

    public function getDisponibilites(): void {
        $date = $_GET['date'] ?? '';

        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !strtotime($date)) {
            $this->jsonResponse(['error' => 'Paramètre date invalide (format attendu : YYYY-MM-DD)'], 400);
        }

        try {
            $creneaux = $this->creneauModel->getDisponibilitesByDate($date);

            foreach ($creneaux as &$row) {
                $row['capacite']    = (int)$row['capacite'];
                $row['reservees']   = (int)$row['reservees'];
                $row['disponibles'] = (int)$row['disponibles'];
                $row['complet']     = (bool)$row['complet'];
            }

            $this->jsonResponse($creneaux);

        } catch (\PDOException $e) {
            error_log('DisponibilitesController error: ' . $e->getMessage());
            $this->jsonResponse(['error' => 'Erreur serveur'], 500);
        }
    }
}
