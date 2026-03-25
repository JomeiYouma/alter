<?php
namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use PDO;

class CommandeController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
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
}