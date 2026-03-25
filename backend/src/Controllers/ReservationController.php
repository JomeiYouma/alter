<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class ReservationController extends Controller {
    private $conn;

    public const PRIX_BILLETS = [
        'PLEIN_TARIF'        => 15.00,
        'MOINS_18'           => 0.00,
        'DIX_HUIT_VINGTCINQ' => 0.00,
        'HANDICAP'           => 0.00,
    ];

    public const LABEL_BILLETS = [
        'PLEIN_TARIF'        => 'Plein tarif',
        'MOINS_18'           => 'Tarif -18 ans',
        'DIX_HUIT_VINGTCINQ' => '18–25 ans',
        'HANDICAP'           => 'Tarif handicap',
    ];

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    // =========================================================
    //  POST /api/reservations
    //  Paramètre optionnel : send_email (bool, défaut true)
    //  Permet à Paiement de grouper l'email global lui-même.
    // =========================================================
    public function create() {
        $data = $this->getPostData();

        $userEmail  = null;
        $isGuest    = false;
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!empty($authHeader) && str_starts_with($authHeader, 'Bearer ')) {
            $payload   = AuthMiddleware::checkToken();
            $userEmail = $payload['email'];
        } else {
            $guestEmail = trim($data['guest_email'] ?? '');
            if (empty($guestEmail) || !filter_var($guestEmail, FILTER_VALIDATE_EMAIL)) {
                $this->jsonResponse(['error' => "Un email valide est requis pour continuer en tant qu'invité."], 400);
            }
            $userEmail = strtolower($guestEmail);
            $isGuest   = true;
        }

        if (!isset($data['places'], $data['date'], $data['time'])) {
            $this->jsonResponse(['error' => 'Places, date et time sont requis'], 400);
        }

        $places  = (int)$data['places'];
        $billets = $data['billets'] ?? [];

        if ($places < 1 || $places > 10) {
            $this->jsonResponse(['error' => 'Le nombre de places doit être compris entre 1 et 10'], 400);
        }

        // Validation date
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $data['date']) || !strtotime($data['date'])) {
            $this->jsonResponse(['error' => 'Date invalide'], 400);
        }

        $time = $data['time'];
        $hour = (int)date('H', strtotime($time));
        if ($hour < 8 || $hour > 18) {
            $this->jsonResponse(['error' => 'Les réservations doivent être entre 08:00 et 18:00'], 400);
        }

        // Calcul prix depuis les constantes serveur (jamais depuis le client)
        $totalPrix = array_sum(
            array_map(fn($b) => self::PRIX_BILLETS[$b['type_billet']] ?? 0, $billets)
        );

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

        $reservationId  = $this->conn->lastInsertId();
        $billetsInseres = [];

        foreach ($billets as $b) {
            $typeBillet   = $b['type_billet']  ?? null;
            $numeroBillet = $b['numero_billet'] ?? null;
            if (!$typeBillet || !array_key_exists($typeBillet, self::PRIX_BILLETS)) continue;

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
            $billetsInseres[] = $b;
        }

        // send_email = false quand Paiement gère un email groupé (billets + produits)
        $sendEmail = $data['send_email'] ?? true;
        if ($sendEmail) {
            $this->sendConfirmationEmail(
                $userEmail, $reservationId,
                $data['date'], $time,
                $places, $billetsInseres, $totalPrix
            );
        }

        $this->jsonResponse([
            'message'        => 'Réservation créée avec succès',
            'reservation_id' => (int)$reservationId,
            'is_guest'       => $isGuest,
            'email'          => $userEmail,
            'total_prix'     => $totalPrix,
            'billets'        => $billetsInseres,
            'date'           => $data['date'],
            'time'           => $time,
            'places'         => $places,
        ], 201);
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

        foreach ($reservations as &$r) {
            $s = $this->conn->prepare(
                "SELECT * FROM billets WHERE reservation_id = :id ORDER BY id ASC"
            );
            $s->execute(['id' => $r['id']]);
            $r['billets'] = $s->fetchAll(PDO::FETCH_ASSOC);
        }
        unset($r);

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

        $checkStmt = $this->conn->prepare("SELECT * FROM reservations WHERE id = :id");
        $checkStmt->execute(['id' => $id]);
        $reservation = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$reservation) {
            $this->jsonResponse(['error' => 'Réservation introuvable'], 404);
        }
        if ($reservation['user_email'] !== $payload['email'] && $payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Non autorisé'], 403);
        }

        $stmt = $this->conn->prepare("UPDATE reservations SET annulation = TRUE WHERE id = :id");
        if (!$stmt->execute(['id' => $id])) {
            $this->jsonResponse(['error' => "Échec de l'annulation"], 500);
        }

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
    //  Mail de confirmation réservation (utilisé hors panier mixte)
    // =========================================================
    public function sendConfirmationEmail($toEmail, $reservationId, $date, $time, $places, $billets, $totalPrix) {
        $mail = new PHPMailer(true);
        try {
            $this->configureMail($mail, $toEmail);
            $ref = '#' . str_pad($reservationId, 6, '0', STR_PAD_LEFT);
            $mail->Subject = "Confirmation de votre réservation — ALTER {$ref}";
            $mail->Body    = $this->buildReservationEmailBody($ref, $toEmail, $date, $time, $places, $billets, $totalPrix);
            $mail->send();
        } catch (Exception $e) {
            error_log("Erreur mail confirmation réservation : " . $mail->ErrorInfo);
        }
    }

    // =========================================================
    //  Helpers mail
    // =========================================================
    private function configureMail(PHPMailer $mail, string $toEmail): void {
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
    }

    public function buildReservationEmailBody($ref, $toEmail, $date, $time, $places, $billets, $totalPrix): string {
        $grouped = [];
        foreach ($billets as $b) {
            $type = $b['type_billet'];
            $grouped[$type] = ($grouped[$type] ?? 0) + 1;
        }

        $billetsHtml = '';
        foreach ($grouped as $type => $qte) {
            $label     = self::LABEL_BILLETS[$type] ?? $type;
            $prixUnit  = self::PRIX_BILLETS[$type]  ?? 0;
            $prixLigne = $prixUnit === 0.0
                ? '<span style="color:#888;">Gratuit</span>'
                : number_format($prixUnit * $qte, 2, ',', '') . ' €';
            $billetsHtml .= "
            <tr>
                <td style='padding:10px 12px; border-bottom:1px solid #eee;'>{$qte}× {$label}</td>
                <td style='padding:10px 12px; border-bottom:1px solid #eee; text-align:right;'>{$prixLigne}</td>
            </tr>";
        }

        $totalFormate = $totalPrix == 0
            ? '<span style="color:#888;">Gratuit</span>'
            : number_format($totalPrix, 2, ',', '') . ' €';

        return "
        <div style='font-family:Arial,sans-serif; max-width:560px; margin:0 auto; border:1px solid #e0e0e0;'>
            <div style='background:#131313; padding:24px 32px;'>
                <p style='color:#fff; margin:0; font-size:1.5rem; font-weight:bold; letter-spacing:6px;'>ALTER</p>
                <p style='color:#aaa; margin:4px 0 0; font-size:0.8rem;'>Exposition Akira — Paris</p>
            </div>
            <div style='padding:32px;'>
                <h2 style='margin-top:0; color:#131313;'>🎟 Billets confirmés !</h2>
                <p style='color:#555; font-size:0.9rem;'>Merci pour votre réservation. Présentez cet email à l'entrée.</p>

                <table style='width:100%; border-collapse:collapse; margin:20px 0; font-size:0.88rem;'>
                    <tr style='background:#f5f5f5;'>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee; color:#888; width:50%;'>Référence</td>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee; font-weight:bold;'>{$ref}</td>
                    </tr>
                    <tr>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee; color:#888;'>Email</td>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee;'>{$toEmail}</td>
                    </tr>
                    <tr style='background:#f5f5f5;'>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee; color:#888;'>Date de visite</td>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee;'>{$date}</td>
                    </tr>
                    <tr>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee; color:#888;'>Créneau</td>
                        <td style='padding:10px 12px; border-bottom:1px solid #eee;'>{$time}</td>
                    </tr>
                    <tr style='background:#f5f5f5;'>
                        <td style='padding:10px 12px; color:#888;'>Nombre de places</td>
                        <td style='padding:10px 12px;'>{$places}</td>
                    </tr>
                </table>

                <table style='width:100%; border-collapse:collapse; margin:20px 0; font-size:0.88rem;'>
                    <thead>
                        <tr style='background:#131313; color:#fff;'>
                            <th style='padding:10px 12px; text-align:left; font-size:0.75rem; letter-spacing:1px;'>BILLETS</th>
                            <th style='padding:10px 12px; text-align:right; font-size:0.75rem; letter-spacing:1px;'>PRIX</th>
                        </tr>
                    </thead>
                    <tbody>{$billetsHtml}</tbody>
                    <tfoot>
                        <tr style='background:#f5f5f5;'>
                            <td style='padding:10px 12px; font-weight:bold;'>Total</td>
                            <td style='padding:10px 12px; text-align:right; font-weight:bold;'>{$totalFormate}</td>
                        </tr>
                    </tfoot>
                </table>

                <p style='font-size:0.8rem; color:#888; border-top:1px solid #eee; padding-top:16px; margin-bottom:0;'>
                    Un justificatif peut être demandé pour les tarifs réduits.
                </p>
            </div>
            <div style='background:#f5f5f5; padding:16px 32px; text-align:center;'>
                <p style='color:#960502; font-weight:bold; margin:0; font-size:0.85rem;'>L'équipe ALTER</p>
            </div>
        </div>";
    }

    private function sendCancellationEmail($toEmail, $date, $time, $places) {
        $mail = new PHPMailer(true);
        try {
            $this->configureMail($mail, $toEmail);
            $mail->Subject = 'Annulation de votre réservation — ALTER';
            $mail->Body    = "
            <div style='font-family:Arial,sans-serif; max-width:500px; margin:0 auto; border:1px solid #e0e0e0;'>
                <div style='background:#131313; padding:24px 32px;'>
                    <p style='color:#fff; margin:0; font-size:1.5rem; font-weight:bold; letter-spacing:6px;'>ALTER</p>
                </div>
                <div style='padding:32px;'>
                    <h2 style='margin-top:0;'>Annulation de réservation</h2>
                    <p>Bonjour,</p>
                    <p>Votre réservation a été annulée par notre équipe.</p>
                    <table style='width:100%; border-collapse:collapse; margin:20px 0; font-size:0.88rem;'>
                        <tr><td style='padding:10px; border:1px solid #eee; color:#888;'>Date</td><td style='padding:10px; border:1px solid #eee;'>{$date}</td></tr>
                        <tr><td style='padding:10px; border:1px solid #eee; color:#888;'>Heure</td><td style='padding:10px; border:1px solid #eee;'>{$time}</td></tr>
                        <tr><td style='padding:10px; border:1px solid #eee; color:#888;'>Places</td><td style='padding:10px; border:1px solid #eee;'>{$places}</td></tr>
                    </table>
                    <p>Vous pouvez effectuer une nouvelle réservation sur notre site.</p>
                    <p style='color:#960502; font-weight:bold;'>L'équipe ALTER</p>
                </div>
            </div>";
            $mail->send();
        } catch (Exception $e) {
            error_log("Erreur mail annulation : " . $mail->ErrorInfo);
        }
    }
}