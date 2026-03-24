<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class ReservationController extends Controller {
    private $conn;

    // Prix unitaires par type de billet (source de vérité côté serveur)
    private const PRIX_BILLETS = [
        'PLEIN_TARIF'        => 15.00,
        'MOINS_18'           => 0.00,
        'DIX_HUIT_VINGTCINQ' => 0.00,
        'HANDICAP'           => 0.00,
    ];

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    // =========================================================
    //  POST /api/reservations
    // =========================================================
    public function create() {
        $payload   = AuthMiddleware::checkToken();
        $userEmail = $payload['email'];

        $data = $this->getPostData();

        if (!isset($data['places'], $data['date'], $data['time'])) {
            $this->jsonResponse(['error' => 'Places, date et time sont requis'], 400);
        }

        $places  = (int)$data['places'];
        $billets = $data['billets'] ?? [];

        if ($places < 1 || $places > 10) {
            $this->jsonResponse(['error' => 'Le nombre de places doit être compris entre 1 et 10'], 400);
        }

        $time = $data['time'];
        $hour = (int)date('H', strtotime($time));
        if ($hour < 8 || $hour > 18) {
            $this->jsonResponse(['error' => 'Les réservations doivent être entre 08:00 et 18:00'], 400);
        }

        // Calcul du total prix côté serveur (ne pas faire confiance au client)
        $totalPrix = array_sum(
            array_map(
                fn($b) => self::PRIX_BILLETS[$b['type_billet']] ?? 0,
                $billets
            )
        );

        // Insertion de la réservation
        $stmt = $this->conn->prepare(
            "INSERT INTO reservations (user_email, places, reservation_date, reservation_time, total_prix)
             VALUES (:email, :places, :date, :time, :total_prix)"
        );

        if (!$stmt->execute([
            'email'      => $userEmail,
            'places'     => $places,
            'date'       => $data['date'],
            'time'       => $time,
            'total_prix' => $totalPrix,
        ])) {
            $this->jsonResponse(['error' => 'Échec de la création de la réservation'], 500);
        }

        $reservationId = $this->conn->lastInsertId();

        // Insertion de chaque billet individuel
        foreach ($billets as $b) {
            $typeBillet  = $b['type_billet']  ?? null;
            $numeroBillet = $b['numero_billet'] ?? null;

            if (!$typeBillet || !array_key_exists($typeBillet, self::PRIX_BILLETS)) {
                continue; // ignorer les billets avec un type inconnu
            }

            $prixUnitaire = self::PRIX_BILLETS[$typeBillet];

            $stmt2 = $this->conn->prepare(
                "INSERT INTO billets (reservation_id, type_billet, quantite, prix_unitaire, numero_billet)
                 VALUES (:rid, :type, 1, :prix, :num)"
            );
            $stmt2->execute([
                'rid'  => $reservationId,
                'type' => $typeBillet,
                'prix' => $prixUnitaire,
                'num'  => $numeroBillet,
            ]);
        }

        $this->jsonResponse(['message' => 'Réservation créée avec succès'], 201);
    }

    // =========================================================
    //  GET /api/reservations
    // =========================================================
    public function index() {
        $payload = AuthMiddleware::checkToken();

        if ($payload['role'] === 'admin') {
            $stmt = $this->conn->prepare("SELECT * FROM reservations ORDER BY id DESC");
            $stmt->execute();
        } else {
            $stmt = $this->conn->prepare(
                "SELECT * FROM reservations WHERE user_email = :email ORDER BY id DESC"
            );
            $stmt->execute(['email' => $payload['email']]);
        }

        $reservations = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Attacher les billets à chaque réservation
        foreach ($reservations as &$r) {
            $s = $this->conn->prepare(
                "SELECT * FROM billets WHERE reservation_id = :id ORDER BY id ASC"
            );
            $s->execute(['id' => $r['id']]);
            $r['billets'] = $s->fetchAll(PDO::FETCH_ASSOC);
        }
        unset($r); // libérer la référence

        $this->jsonResponse(['reservations' => $reservations]);
    }

    // =========================================================
    //  POST /api/reservations/cancel
    // =========================================================
    public function cancel() {
        $payload = AuthMiddleware::checkToken();
        $data    = $this->getPostData();

        if (!isset($data['id'])) {
            $this->jsonResponse(['error' => 'ID de réservation requis'], 400);
        }

        $id = (int)$data['id'];

        // Récupérer la réservation complète pour le mail éventuel
        $checkStmt = $this->conn->prepare("SELECT * FROM reservations WHERE id = :id");
        $checkStmt->execute(['id' => $id]);
        $reservation = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$reservation) {
            $this->jsonResponse(['error' => 'Réservation introuvable'], 404);
        }

        if ($reservation['user_email'] !== $payload['email'] && $payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Non autorisé'], 403);
        }

        // Annulation
        $stmt = $this->conn->prepare("UPDATE reservations SET annulation = TRUE WHERE id = :id");
        if (!$stmt->execute(['id' => $id])) {
            $this->jsonResponse(['error' => 'Échec de l\'annulation'], 500);
        }

        // Envoyer un mail uniquement si c'est un admin qui annule le billet d'un autre utilisateur
        $annuleParlAdmin = $payload['role'] === 'admin'
            && $reservation['user_email'] !== $payload['email'];

        if ($annuleParlAdmin) {
            $this->sendCancellationEmail(
                $reservation['user_email'],
                $reservation['reservation_date'],
                $reservation['reservation_time'],
                $reservation['places']
            );
        }

        $this->jsonResponse(['message' => 'Réservation annulée avec succès']);
    }

    // =========================================================
    //  Mail d'annulation (admin → utilisateur)
    // =========================================================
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
            error_log("Erreur envoi mail annulation : " . $mail->ErrorInfo);
        }
    }
}