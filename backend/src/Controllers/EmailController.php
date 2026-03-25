<?php
namespace App\Controllers;

use App\Middleware\AuthMiddleware;

/**
 * POST /api/email/confirmation
 *
 * Envoie un unique email récapitulatif groupant billets et/ou produits.
 * Appelé par Paiement.jsx après que toutes les créations ont réussi.
 *
 * Body JSON :
 * {
 *   "guest_email": "...",          // si invité (sinon on lit via le token)
 *   "reservations": [ ...données renvoyées par /api/reservations ],
 *   "commandes":    [ ...données renvoyées par /api/commandes    ]
 * }
 */
class EmailController extends Controller {

    public function sendConfirmation() {
        $data = $this->getPostData();
        error_log("=== EmailController appelé ===");
        error_log("Data reçue : " . json_encode($data, JSON_UNESCAPED_UNICODE));

        // Résoudre l'email destinataire
        $toEmail    = null;
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!empty($authHeader) && str_starts_with($authHeader, 'Bearer ')) {
            $payload = AuthMiddleware::checkToken();
            $toEmail = $payload['email'];
        } else {
            $guestEmail = trim($data['guest_email'] ?? '');
            if (empty($guestEmail) || !filter_var($guestEmail, FILTER_VALIDATE_EMAIL)) {
                $this->jsonResponse(['error' => 'Email destinataire invalide ou manquant.'], 400);
            }
            $toEmail = strtolower($guestEmail);
        }

        $reservations = $data['reservations'] ?? [];
        $commandes    = $data['commandes']    ?? [];

        if (empty($reservations) && empty($commandes)) {
            $this->jsonResponse(['error' => 'Aucune donnée à envoyer.'], 400);
        }

        $cmdCtrl = new CommandeController();
        $sendResult = $cmdCtrl->sendGroupedConfirmationEmail($toEmail, $reservations, $commandes);

        if (empty($sendResult['ok'])) {
            $this->jsonResponse([
                'error' => 'Envoi de l\'email impossible.',
                'detail' => $sendResult['error'] ?? 'Erreur SMTP inconnue.',
                'mailer_error' => $sendResult['mailer_error'] ?? '',
            ], 500);
        }

        $this->jsonResponse(['message' => 'Email de confirmation envoyé.']);
    }
}