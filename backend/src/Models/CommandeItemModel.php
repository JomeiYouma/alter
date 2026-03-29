<?php
namespace App\Models;

use PDO;

class CommandeItemModel extends Model {
    protected string $table = 'commande_items';

    public function createForCommande(int $commandeId, array $item): bool {
        $stmt = $this->conn->prepare(
            "INSERT INTO {$this->table} (commande_id, produit_id, nom, prix_unitaire, quantite, sous_total)
             VALUES (:cid, :pid, :nom, :prix, :qte, :sous)"
        );
        return $stmt->execute([
            'cid'  => $commandeId,
            'pid'  => $item['produit_id'],
            'nom'  => $item['nom'],
            'prix' => $item['prix_unitaire'],
            'qte'  => $item['quantite'],
            'sous' => $item['sous_total'],
        ]);
    }

    public function findByCommandeId(int $commandeId): array {
        $stmt = $this->conn->prepare(
            "SELECT ci.*, p.image 
             FROM {$this->table} ci
             LEFT JOIN produits p ON ci.produit_id = p.id
             WHERE ci.commande_id = :id ORDER BY ci.id ASC"
        );
        $stmt->execute(['id' => $commandeId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
