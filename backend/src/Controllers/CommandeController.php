<?php
namespace App\Controllers;

use App\Middleware\AuthMiddleware;
use App\Models\CommandeModel;
use App\Models\CommandeItemModel;
use App\Models\ProduitModel;

class CommandeController extends Controller {
    private CommandeModel $commandeModel;
    private CommandeItemModel $commandeItemModel;
    private ProduitModel $produitModel;

    public function __construct() {
        $this->commandeModel     = new CommandeModel();
        $this->commandeItemModel = new CommandeItemModel();
        $this->produitModel      = new ProduitModel();
    }

    // =========================================================
    //  POST /api/commandes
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

        $totalPrix    = 0;
        $itemsValides = [];

        foreach ($items as $item) {
            $produitId = (int)($item['id'] ?? 0);
            $quantite  = max(1, min(10, (int)($item['quantite'] ?? 1)));
            if ($produitId <= 0) continue;

            $produit = $this->produitModel->findById($produitId);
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

        $commandeId = $this->commandeModel->create($userEmail, $totalPrix);
        if (!$commandeId) {
            $this->jsonResponse(['error' => 'Échec de la création de la commande.'], 500);
        }

        foreach ($itemsValides as $i) {
            $this->commandeItemModel->createForCommande($commandeId, $i);
        }

        $this->jsonResponse([
            'message'     => 'Commande créée avec succès.',
            'commande_id' => $commandeId,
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

        $commandes = $payload['role'] === 'admin'
            ? $this->commandeModel->findAllAdmin()
            : $this->commandeModel->findAllByEmail($payload['email']);

        foreach ($commandes as &$c) {
            $c['items'] = $this->commandeItemModel->findByCommandeId((int)$c['id']);
        }
        unset($c);

        $this->jsonResponse(['commandes' => $commandes]);
    }
}
