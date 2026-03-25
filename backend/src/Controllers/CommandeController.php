<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class CommandeController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    // =========================================================
    //  POST /api/commandes
    //  Paramètre optionnel : send_email (bool, défaut true)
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

        $items = $data['items'] ?? [];
        if (empty($items)) {
            $this->jsonResponse(['error' => 'La commande ne contient aucun produit.'], 400);
        }

        // Récupérer les prix réels depuis la BDD (jamais faire confiance au client)
        $totalPrix    = 0;
        $itemsValides = [];

        foreach ($items as $item) {
            $produitId = (int)($item['id'] ?? 0);
            $quantite  = max(1, min(10, (int)($item['quantite'] ?? 1)));
            if ($produitId <= 0) continue;

            $stmt = $this->conn->prepare("SELECT id, nom, prix FROM produits WHERE id = :id");
            $stmt->execute(['id' => $produitId]);
            $produit = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$produit) continue;

            $prixUnitaire = (float)$produit['prix'];
            $sousTot      = $prixUnitaire * $quantite;
            $totalPrix   += $sousTot;

            $itemsValides[] = [
                'produit_id'    => $produitId,
                'nom'           => $produit['nom'],
                'prix_unitaire' => $prixUnitaire,
                'quantite'      => $quantite,
                'sous_total'    => $sousTot,
            ];
        }

        if (empty($itemsValides)) {
            $this->jsonResponse(['error' => 'Aucun produit valide trouvé.'], 400);
        }

        $stmt = $this->conn->prepare(
            "INSERT INTO commandes (user_email, total_prix, statut)
             VALUES (:email, :total, 'EN_ATTENTE')"
        );
        if (!$stmt->execute(['email' => $userEmail, 'total' => $totalPrix])) {
            $this->jsonResponse(['error' => 'Échec de la création de la commande.'], 500);
        }

        $commandeId = $this->conn->lastInsertId();

        foreach ($itemsValides as $i) {
            $stmt2 = $this->conn->prepare(
                "INSERT INTO commande_items (commande_id, produit_id, nom, prix_unitaire, quantite, sous_total)
                 VALUES (:cid, :pid, :nom, :prix, :qte, :sous)"
            );
            $stmt2->execute([
                'cid'  => $commandeId,
                'pid'  => $i['produit_id'],
                'nom'  => $i['nom'],
                'prix' => $i['prix_unitaire'],
                'qte'  => $i['quantite'],
                'sous' => $i['sous_total'],
            ]);
        }

        // send_email = false quand Paiement gère un email groupé
        $sendEmail = $data['send_email'] ?? true;
        if ($sendEmail) {
            $this->sendConfirmationEmail($userEmail, $commandeId, $itemsValides, $totalPrix);
        }

        $this->jsonResponse([
            'message'     => 'Commande créée avec succès.',
            'commande_id' => (int)$commandeId,
            'total'       => $totalPrix,
            'is_guest'    => $isGuest,
            'email'       => $userEmail,
            'items'       => $itemsValides,
        ], 201);
    }

    // =========================================================
    //  GET /api/commandes
    // =========================================================
    public function index() {
        $payload = AuthMiddleware::checkToken();

        if ($payload['role'] === 'admin') {
            $stmt = $this->conn->prepare("SELECT * FROM commandes ORDER BY id DESC");
            $stmt->execute();
        } else {
            $stmt = $this->conn->prepare(
                "SELECT * FROM commandes WHERE user_email = :email ORDER BY id DESC"
            );
            $stmt->execute(['email' => $payload['email']]);
        }

        $commandes = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($commandes as &$c) {
            $s = $this->conn->prepare(
                "SELECT * FROM commande_items WHERE commande_id = :id ORDER BY id ASC"
            );
            $s->execute(['id' => $c['id']]);
            $c['items'] = $s->fetchAll(PDO::FETCH_ASSOC);
        }
        unset($c);

        $this->jsonResponse(['commandes' => $commandes]);
    }

    // =========================================================
    //  Mail de confirmation commande produits uniquement
    // =========================================================
    public function sendConfirmationEmail($toEmail, $commandeId, $items, $totalPrix) {
        $mail = new PHPMailer(true);
        try {
            $this->configureMail($mail, $toEmail);
            $ref = '#' . str_pad($commandeId, 6, '0', STR_PAD_LEFT);
            $mail->Subject = "Confirmation de votre commande — ALTER {$ref}";
            $mail->Body    = $this->buildCommandeEmailBody($ref, $toEmail, $items, $totalPrix);
            $mail->send();
        } catch (Exception $e) {
            error_log("Erreur mail confirmation commande : " . $mail->ErrorInfo);
        }
    }

    // =========================================================
    //  Mail récapitulatif groupé (billets + produits)
    //  Appelé par un endpoint dédié depuis Paiement.jsx
    // =========================================================
    public function sendGroupedConfirmationEmail($toEmail, $reservationData, $commandeData): array {
        $mail = new PHPMailer(true);
        try {
            $this->configureMail($mail, $toEmail);
            $mail->Subject = "Confirmation de votre commande — ALTER";
            $mail->Body    = $this->buildGroupedEmailBody($toEmail, $reservationData, $commandeData);
            $mail->send();
            return ['ok' => true];
        } catch (Exception $e) {
            error_log("Erreur mail groupé DÉTAIL : " . $e->getMessage());
            error_log("PHPMailer error : " . $mail->ErrorInfo);
            return [
                'ok' => false,
                'error' => $e->getMessage(),
                'mailer_error' => $mail->ErrorInfo,
            ];
        }
    }

    private function configureMail(PHPMailer $mail, string $toEmail): void {
        $mailUser = trim($_ENV['MAIL_USER'] ?? '');
        $mailPass = preg_replace('/\s+/', '', (string)($_ENV['MAIL_PASS'] ?? ''));

        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = $mailUser;
        $mail->Password   = $mailPass;
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;
        $mail->CharSet    = 'UTF-8';
        $mail->setFrom($mailUser, 'ALTER Exposition');
        $mail->addAddress($toEmail);
        $mail->isHTML(true);
    }

    public function buildCommandeEmailBody($ref, $toEmail, $items, $totalPrix): string {
        $lignesHtml = '';
        foreach ($items as $i) {
            $lignesHtml .= "
            <tr>
                <td style='padding:10px 12px; border-bottom:1px solid #eee;'>{$i['nom']}</td>
                <td style='padding:10px 12px; border-bottom:1px solid #eee; text-align:center;'>{$i['quantite']}</td>
                <td style='padding:10px 12px; border-bottom:1px solid #eee; text-align:right;'>" . number_format($i['prix_unitaire'], 2, ',', '') . " €</td>
                <td style='padding:10px 12px; border-bottom:1px solid #eee; text-align:right;'>" . number_format($i['sous_total'], 2, ',', '') . " €</td>
            </tr>";
        }
        $totalFormate = number_format($totalPrix, 2, ',', '') . ' €';

        return $this->wrapEmailLayout("
            <h2 style='margin-top:0; color:#131313;'>🛍 Commande confirmée !</h2>
            <p style='color:#555; font-size:0.9rem;'>Merci pour votre commande. Vous recevrez vos articles sous 2–3 jours ouvrés.</p>

            <table style='width:100%; border-collapse:collapse; margin:20px 0; font-size:0.88rem;'>
                <tr style='background:#f5f5f5;'>
                    <td style='padding:10px 12px; border-bottom:1px solid #eee; color:#888;'>Référence commande</td>
                    <td style='padding:10px 12px; border-bottom:1px solid #eee; font-weight:bold;'>{$ref}</td>
                </tr>
                <tr>
                    <td style='padding:10px 12px; color:#888;'>Email</td>
                    <td style='padding:10px 12px;'>{$toEmail}</td>
                </tr>
            </table>

            <table style='width:100%; border-collapse:collapse; margin:20px 0; font-size:0.88rem;'>
                <thead>
                    <tr style='background:#131313; color:#fff;'>
                        <th style='padding:10px 12px; text-align:left; font-size:0.75rem; letter-spacing:1px;'>ARTICLE</th>
                        <th style='padding:10px 12px; text-align:center; font-size:0.75rem; letter-spacing:1px;'>QTÉ</th>
                        <th style='padding:10px 12px; text-align:right; font-size:0.75rem; letter-spacing:1px;'>PRIX UNIT.</th>
                        <th style='padding:10px 12px; text-align:right; font-size:0.75rem; letter-spacing:1px;'>TOTAL</th>
                    </tr>
                </thead>
                <tbody>{$lignesHtml}</tbody>
                <tfoot>
                    <tr style='background:#f5f5f5;'>
                        <td colspan='3' style='padding:10px 12px; font-weight:bold;'>Total</td>
                        <td style='padding:10px 12px; text-align:right; font-weight:bold;'>{$totalFormate}</td>
                    </tr>
                </tfoot>
            </table>

            <p style='font-size:0.8rem; color:#888; border-top:1px solid #eee; padding-top:16px; margin-bottom:0;'>
                Livraison gratuite dès 50 € d'achat. Expédition sous 2–3 jours ouvrés.<br>
                Retours gratuits sous 30 jours.
            </p>");
    }

    private function buildGroupedEmailBody($toEmail, $reservationData, $commandeData): string {
        $sections = '';

        // ── Section billets ──
        if (!empty($reservationData)) {
            $resaCtrl = new ReservationController();
            foreach ($reservationData as $resa) {
                $ref = '#' . str_pad($resa['reservation_id'], 6, '0', STR_PAD_LEFT);
                $sections .= $resaCtrl->buildReservationEmailBody(
                    $ref, $toEmail,
                    $resa['date'], $resa['time'],
                    $resa['places'], $resa['billets'], $resa['total_prix']
                );
                $sections .= "<div style='height:16px'></div>";
            }
        }

        // ── Section produits ──
        if (!empty($commandeData)) {
            foreach ($commandeData as $cmd) {
                $ref = '#' . str_pad($cmd['commande_id'], 6, '0', STR_PAD_LEFT);
                $sections .= $this->buildCommandeEmailBody($ref, $toEmail, $cmd['items'], $cmd['total']);
                $sections .= "<div style='height:16px'></div>";
            }
        }

        return $this->wrapEmailLayout($sections);
    }

    private function wrapEmailLayout(string $content): string {
        return "
        <div style='font-family:Arial,sans-serif; max-width:600px; margin:0 auto; border:1px solid #e0e0e0;'>
            <div style='background:#131313; padding:24px 32px;'>
                <p style='color:#fff; margin:0; font-size:1.5rem; font-weight:bold; letter-spacing:6px;'>ALTER</p>
                <p style='color:#aaa; margin:4px 0 0; font-size:0.8rem;'>Exposition Akira — Paris</p>
            </div>
            <div style='padding:32px;'>
                {$content}
            </div>
            <div style='background:#f5f5f5; padding:16px 32px; text-align:center;'>
                <p style='color:#960502; font-weight:bold; margin:0; font-size:0.85rem;'>L'équipe ALTER</p>
            </div>
        </div>";
    }
}