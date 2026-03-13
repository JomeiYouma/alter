<?php
namespace App\Controllers;

use App\Models\Reservation;
use App\Middleware\AuthMiddleware;
use PDO;

class ReservationController extends Controller {

    public function create() {
        // middleware verifies token before moving forward
        $payload = AuthMiddleware::checkToken();
        $userEmail = $payload['email'];

        $data = $this->getPostData();
        
        if (!isset($data['places']) || !isset($data['date']) || !isset($data['time'])) {
            $this->jsonResponse(['error' => 'Places, date, and time are required'], 400);
        }

        $places = (int)$data['places'];
        if ($places < 1 || $places > 10) {
            $this->jsonResponse(['error' => 'Places must be between 1 and 10'], 400);
        }

        $time = $data['time'];
        $hour = (int)date('H', strtotime($time));
        if ($hour < 8 || $hour > 18) {
            $this->jsonResponse(['error' => 'Reservations must be between 08:00 and 18:00'], 400);
        }

        $reservationModel = new Reservation();

        if ($reservationModel->create($userEmail, $places, $data['date'], $time)) {
            $this->jsonResponse(['message' => 'Reservation successful'], 201);
        } else {
            $this->jsonResponse(['error' => 'Failed to create reservation'], 500);
        }
    }

    public function index() {
        // Check if admin or user wants to see their reservations
        $payload = AuthMiddleware::checkToken();
        
        $reservationModel = new Reservation();

        if ($payload['role'] === 'admin') {
            $reservations = $reservationModel->findAll();
        } else {
            $reservations = $reservationModel->findByUserEmail($payload['email']);
        }
        
        $this->jsonResponse(['reservations' => $reservations]);
    }

    public function cancel() {
        $payload = AuthMiddleware::checkToken();
        $data = $this->getPostData();

        if (!isset($data['id'])) {
            $this->jsonResponse(['error' => 'Reservation ID required'], 400);
        }

        $id = (int)$data['id'];
        $reservationModel = new Reservation();

        // Verify ownership
        $reservation = $reservationModel->findById($id);

        if (!$reservation) {
            $this->jsonResponse(['error' => 'Reservation not found'], 404);
        }

        if ($reservation['user_email'] !== $payload['email'] && $payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Unauthorized'], 403);
        }

        if ($reservationModel->cancel($id)) {
            $this->jsonResponse(['message' => 'Reservation cancelled successfully']);
        } else {
            $this->jsonResponse(['error' => 'Failed to cancel reservation'], 500);
        }
    }
}
