<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class ReservationController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function create() {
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

        // Récupérer la réservation complète pour avoir toutes les infos pour le mail
        $checkStmt = $this->conn->prepare("SELECT * FROM reservations WHERE id = :id");
        $checkStmt->execute(['id' => $id]);
        $reservation = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$reservation) {
            $this->jsonResponse(['error' => 'Reservation not found'], 404);
        }

        if ($reservation['user_email'] !== $payload['email'] && $payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Unauthorized'], 403);
        }

        // Annuler la réservation
        $stmt = $this->conn->prepare("UPDATE reservations SET annulation = TRUE WHERE id = :id");
        if (!$stmt->execute(['id' => $id])) {
            $this->jsonResponse(['error' => 'Failed to cancel reservation'], 500);
        }

        // ✅ Envoyer un mail uniquement si c'est un admin qui annule
        $annuleParlAdmin = $payload['role'] === 'admin' && $reservation['user_email'] !== $payload['email'];

        if ($annuleParlAdmin) {
            $this->sendCancellationEmail(
                $reservation['user_email'],
                $reservation['reservation_date'],
                $reservation['reservation_time'],
                $reservation['places']
            );
        }

        $this->jsonResponse(['message' => 'Reservation cancelled successfully']);
    }

    // ✅ Fonction d'envoi du mail d'annulation
    private function sendCancellationEmail($toEmail, $date, $time, $places) {
        $mail = new PHPMailer(true);
        try {
            $mail->isSMTP();
            $mail->Host       = 'smtp.gmail.com';
            $mail->SMTPAuth   = true;
            $mail->Username   = $_ENV['MAIL_USER'] ?? '';
            $mail->Password   = $_ENV['MAIL_PASS'] ?? '';
            $mail->SMTPSecure = 'tls';
            $mail->Port       = 587;
            $mail->CharSet    = 'UTF-8';

            $mail->setFrom($_ENV['MAIL_USER'] ?? '', 'ALTER Exposition');
            $mail->addAddress($toEmail);

            $mail->isHTML(true);
            $mail->Subject = 'Annulation de votre réservation — ALTER';
            $mail->Body    = "
                <div style='font-family: Space Grotesk, sans-serif; max-width: 500px; margin: 0 auto;'>
                    <h2 style='font-family: Chakra Petch, sans-serif; color: #131313;'>ALTER — Annulation de réservation</h2>
                    <p>Bonjour,</p>
                    <p>Votre réservation a été annulée par notre équipe.</p>
                    <table style='width: 100%; border-collapse: collapse; margin: 20px 0;'>
                        <tr>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'><strong>Date</strong></td>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'>{$date}</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'><strong>Heure</strong></td>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'>{$time}</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'><strong>Places</strong></td>
                            <td style='padding: 8px; border: 1px solid #e0e0e0;'>{$places}</td>
                        </tr>
                    </table>
                    <p>Vous pouvez effectuer une nouvelle réservation sur notre site.</p>
                    <p style='color: #960502; font-weight: bold;'>L'équipe ALTER</p>
                </div>
            ";

            $mail->send();
        } catch (Exception $e) {
            // On log l'erreur mais on ne bloque pas la réponse API
            error_log("Erreur envoi mail annulation : " . $mail->ErrorInfo);
        }
    }
}