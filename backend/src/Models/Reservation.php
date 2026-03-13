<?php
namespace App\Models;

use App\Config\Database;
use PDO;

class Reservation {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function create($userEmail, $places, $date, $time) {
        $stmt = $this->conn->prepare("INSERT INTO reservations (user_email, places, reservation_date, reservation_time) VALUES (:email, :places, :date, :time)");
        return $stmt->execute([
            'email' => $userEmail,
            'places' => $places,
            'date' => $date,
            'time' => $time
        ]);
    }

    public function findAll() {
        $stmt = $this->conn->prepare("SELECT * FROM reservations");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findByUserEmail($email) {
        $stmt = $this->conn->prepare("SELECT * FROM reservations WHERE user_email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM reservations WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function cancel($id) {
        $stmt = $this->conn->prepare("UPDATE reservations SET annulation = TRUE WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
