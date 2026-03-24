<?php
namespace App\Controllers;

use App\Config\Database;
use PDO;

class ProduitsController extends Controller {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function index() {
        $stmt = $this->conn->prepare("SELECT * FROM produits ORDER BY created_at DESC");
        $stmt->execute();
        $produits = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $this->jsonResponse(['produits' => $produits]);
    }

    public function show() {
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if ($id <= 0) {
            $this->jsonResponse(['error' => 'ID invalide'], 400);
        }

        $stmt = $this->conn->prepare("SELECT * FROM produits WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $produit = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$produit) {
            $this->jsonResponse(['error' => 'Produit non trouvé'], 404);
        }

        $this->jsonResponse(['produit' => $produit]);
    }
}