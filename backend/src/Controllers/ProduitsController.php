<?php
namespace App\Controllers;

use App\Models\ProduitModel;

class ProduitsController extends Controller {
    private ProduitModel $produitModel;

    public function __construct() {
        $this->produitModel = new ProduitModel();
    }

    public function index() {
        $this->jsonResponse(['produits' => $this->produitModel->findAll()]);
    }

    public function show() {
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if ($id <= 0) {
            $this->jsonResponse(['error' => 'ID invalide'], 400);
        }

        $produit = $this->produitModel->findById($id);
        if (!$produit) {
            $this->jsonResponse(['error' => 'Produit non trouvé'], 404);
        }

        $this->jsonResponse(['produit' => $produit]);
    }

    public function getVariants() {
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if ($id <= 0) {
            $this->jsonResponse(['error' => 'ID invalide'], 400);
            return;
        }

        $this->jsonResponse(['variants' => $this->produitModel->findVariants($id)]);
    }
}
