<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;

class ReservationController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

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

        $stmt = $this->conn->prepare("INSERT INTO reservations (user_email, places, reservation_date, reservation_time) VALUES (:email, :places, :date, :time)");
        if ($stmt->execute([
            'email' => $userEmail,
            'places' => $places,
            'date' => $data['date'],
            'time' => $time
        ])) {
            $this->jsonResponse(['message' => 'Reservation successful'], 201);
        } else {
            $this->jsonResponse(['error' => 'Failed to create reservation'], 500);
        }
    }

    public function index() {
        // Check if admin or user wants to see their reservations
        $payload = AuthMiddleware::checkToken();

        if ($payload['role'] === 'admin') {
            $stmt = $this->conn->prepare("SELECT * FROM reservations");
            $stmt->execute();
        } else {
            $stmt = $this->conn->prepare("SELECT * FROM reservations WHERE user_email = :email");
            $stmt->execute(['email' => $payload['email']]);
        }
        
        $reservations = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $this->jsonResponse(['reservations' => $reservations]);
    }

    public function cancel() {
        $payload = AuthMiddleware::checkToken();
        $data = $this->getPostData();

        if (!isset($data['id'])) {
            $this->jsonResponse(['error' => 'Reservation ID required'], 400);
        }

        $id = (int)$data['id'];

        // Verify ownership
        $checkStmt = $this->conn->prepare("SELECT user_email FROM reservations WHERE id = :id");
        $checkStmt->execute(['id' => $id]);
        $reservation = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$reservation) {
            $this->jsonResponse(['error' => 'Reservation not found'], 404);
        }

        if ($reservation['user_email'] !== $payload['email'] && $payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Unauthorized'], 403);
        }

        $stmt = $this->conn->prepare("UPDATE reservations SET annulation = TRUE WHERE id = :id");
        if ($stmt->execute(['id' => $id])) {
            $this->jsonResponse(['message' => 'Reservation cancelled successfully']);
        } else {
            $this->jsonResponse(['error' => 'Failed to cancel reservation'], 500);
        }
    }
}
