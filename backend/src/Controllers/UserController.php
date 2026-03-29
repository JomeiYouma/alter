<?php
namespace App\Controllers;

use App\Middleware\AuthMiddleware;
use App\Models\UserModel;
use App\Models\ReservationModel;

class UserController extends Controller {
    private UserModel $userModel;
    private ReservationModel $reservationModel;

    public function __construct() {
        $this->userModel        = new UserModel();
        $this->reservationModel = new ReservationModel();
    }

    public function index() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $this->jsonResponse(['users' => $this->userModel->getAllPublic()]);
    }

    public function updateRole() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $data = $this->getPostData();
        if (!isset($data['id']) || !isset($data['role'])) {
            $this->jsonResponse(['error' => 'ID et rôle requis'], 400);
        }
        if (!in_array($data['role'], ['user', 'admin'], true)) {
            $this->jsonResponse(['error' => 'Rôle invalide'], 400);
        }

        if ($this->userModel->updateRole((int)$data['id'], $data['role'])) {
            $this->jsonResponse(['message' => 'Rôle mis à jour']);
        } else {
            $this->jsonResponse(['error' => 'Erreur mise à jour'], 500);
        }
    }

    public function delete() {
        $payload = AuthMiddleware::checkToken();
        if ($payload['role'] !== 'admin') {
            $this->jsonResponse(['error' => 'Accès refusé'], 403);
        }

        $data = $this->getPostData();
        if (!isset($data['id'])) {
            $this->jsonResponse(['error' => 'ID requis'], 400);
        }

        $user = $this->userModel->findById((int)$data['id']);
        if (!$user) {
            $this->jsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }
        if ($user['email'] === $payload['email']) {
            $this->jsonResponse(['error' => 'Vous ne pouvez pas supprimer votre propre compte'], 400);
        }

        $this->reservationModel->deleteByEmail($user['email']);

        if ($this->userModel->deleteByEmail($user['email'])) {
            $this->jsonResponse(['message' => 'Utilisateur et ses réservations supprimés']);
        } else {
            $this->jsonResponse(['error' => 'Erreur suppression'], 500);
        }
    }
}
