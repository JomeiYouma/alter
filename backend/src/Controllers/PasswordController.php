<?php
namespace App\Controllers;

use App\Models\UserModel;
use App\Models\PasswordResetModel;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class PasswordController extends Controller {
    private UserModel $userModel;
    private PasswordResetModel $resetModel;

    public function __construct() {
        $this->userModel  = new UserModel();
        $this->resetModel = new PasswordResetModel();
    }

    public function forgotPassword() {
        $data = $this->getPostData();
        if (!isset($data['email'])) {
            $this->jsonResponse(['error' => 'Email requis'], 400);
            return;
        }

        $email = strtolower(trim(htmlspecialchars(strip_tags($data['email']))));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
            return;
        }

        if (!$this->userModel->emailExists($email)) {
            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
            return;
        }

        $token = bin2hex(random_bytes(32));
        $this->resetModel->deleteByEmail($email);
        $this->resetModel->create($email, $token);

        $frontUrl  = rtrim($_ENV['FRONT_URL'] ?? 'http://localhost:5173', '/');
        $resetLink = "{$frontUrl}/reset-password?token={$token}";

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
            $mail->addAddress($email);
            $mail->isHTML(true);
            $mail->Subject = 'Réinitialisation de votre mot de passe — ALTER';
            $mail->Body    = "
            <div style='font-family:Arial,sans-serif; max-width:560px; margin:0 auto; border:1px solid #e0e0e0;'>
                <div style='background:#131313; padding:24px 32px;'>
                    <p style='color:#fff; margin:0; font-size:1.5rem; font-weight:bold; letter-spacing:6px;'>ALTER</p>
                    <p style='color:#aaa; margin:4px 0 0; font-size:0.8rem;'>Exposition Akira — Paris</p>
                </div>
                <div style='padding:32px;'>
                    <h2 style='margin-top:0; color:#131313;'>Réinitialisation de mot de passe</h2>
                    <p style='color:#555;'>Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe. Ce lien est valable <strong>1 heure</strong>.</p>
                    <div style='text-align:center; margin:32px 0;'>
                        <a href='{$resetLink}' style='background:#960502; color:#fff; padding:12px 28px; border-radius:4px; text-decoration:none; font-weight:bold; font-size:0.9rem;'>
                            Réinitialiser mon mot de passe
                        </a>
                    </div>
                    <p style='font-size:0.8rem; color:#888;'>Si vous n'avez pas demandé cette réinitialisation, ignorez simplement cet email.</p>
                </div>
                <div style='background:#f5f5f5; padding:16px 32px; text-align:center;'>
                    <p style='color:#960502; font-weight:bold; margin:0; font-size:0.85rem;'>L'équipe ALTER</p>
                </div>
            </div>";

            $mail->send();
            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
        } catch (Exception $e) {
            error_log("Erreur mail reset password : " . $mail->ErrorInfo);
            $this->jsonResponse(['message' => 'Si cet email existe, un lien a été envoyé']);
        }
    }

    public function resetPassword() {
        $data = $this->getPostData();
        if (!isset($data['token']) || !isset($data['password'])) {
            $this->jsonResponse(['error' => 'Token et mot de passe requis'], 400);
            return;
        }
        if (strlen($data['password']) < 6) {
            $this->jsonResponse(['error' => 'Minimum 6 caractères'], 400);
            return;
        }

        $reset = $this->resetModel->findByToken($data['token']);
        if (!$reset) {
            $this->jsonResponse(['error' => 'Token invalide'], 400);
            return;
        }
        if ($this->resetModel->isExpired($reset['created_at'])) {
            $this->resetModel->deleteByToken($data['token']);
            $this->jsonResponse(['error' => 'Token expiré'], 400);
            return;
        }

        $hashed = password_hash($data['password'], PASSWORD_BCRYPT);
        $this->userModel->updatePassword($reset['email'], $hashed);
        $this->resetModel->deleteByToken($data['token']);

        $this->jsonResponse(['message' => 'Mot de passe mis à jour avec succès']);
    }
}
