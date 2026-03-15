<?php
namespace App\Controllers;

use App\Config\Database;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PDO;

class PasswordController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function forgotPassword() {
        $data = $this->getPostData();
        if (!isset($data['email'])) {
            $this->jsonResponse(['error' => 'Email requis'], 400);
            return;
        }

        $email = htmlspecialchars(strip_tags($data['email']));

        // Vérifier si l'email existe
        $stmt = $this->conn->prepare("SELECT id FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        if ($stmt->rowCount() === 0) {
            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
            return;
        }

        // Générer un token
        $token = bin2hex(random_bytes(32));

        // Supprimer les anciens tokens
        $this->conn->prepare("DELETE FROM password_resets WHERE email = :email")->execute(['email' => $email]);

        // Sauvegarder le token
        $stmt = $this->conn->prepare("INSERT INTO password_resets (email, token) VALUES (:email, :token)");
        $stmt->execute(['email' => $email, 'token' => $token]);

        // Envoyer l'email
        $resetLink = "http://localhost:5173/reset-password?token=$token";

        $mail = new PHPMailer(true);
        try {
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = $_ENV['MAIL_USER'];
            $mail->Password = $_ENV['MAIL_PASS'];
            $mail->SMTPSecure = 'tls';
            $mail->Port = 587;
            $mail->CharSet = 'UTF-8';

            $mail->setFrom($_ENV['MAIL_USER'], 'Exposition ALTER');
            $mail->addAddress($email);
            $mail->Subject = 'Réinitialisation de votre mot de passe';
            $mail->Body = "
                <h2>Réinitialisation de mot de passe</h2>
                <p>Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe :</p>
                <a href='$resetLink'>$resetLink</a>
                <p>Ce lien expire dans 1 heure.</p>
            ";
            $mail->isHTML(true);
            $mail->send();

            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
        } catch (Exception $e) {
            $this->jsonResponse(['error' => 'Erreur envoi email : ' . $mail->ErrorInfo], 500);
        }
    }

    public function resetPassword() {
        $data = $this->getPostData();
        if (!isset($data['token']) || !isset($data['password'])) {
            $this->jsonResponse(['error' => 'Token et mot de passe requis'], 400);
            return;
        }

        $token = $data['token'];
        $password = password_hash($data['password'], PASSWORD_BCRYPT);

        // Vérifier le token (valide 1 heure)
        $stmt = $this->conn->prepare("SELECT email, created_at FROM password_resets WHERE token = :token");
        $stmt->execute(['token' => $token]);
        $reset = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$reset) {
            $this->jsonResponse(['error' => 'Token invalide'], 400);
            return;
        }

        // Vérifier expiration (1 heure)
        $createdAt = strtotime($reset['created_at']);
        if (time() - $createdAt > 3600) {
            $this->jsonResponse(['error' => 'Token expiré'], 400);
            return;
        }

        // Mettre à jour le mot de passe
        $stmt = $this->conn->prepare("UPDATE users SET password = :password WHERE email = :email");
        $stmt->execute(['password' => $password, 'email' => $reset['email']]);

        // Supprimer le token
        $this->conn->prepare("DELETE FROM password_resets WHERE token = :token")->execute(['token' => $token]);

        $this->jsonResponse(['message' => 'Mot de passe mis à jour avec succès']);
    }
}