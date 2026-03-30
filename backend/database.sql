-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : lun. 30 mars 2026
-- Version du serveur : 11.4.10-MariaDB

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `madore_alter_db`
--

-- --------------------------------------------------------
-- Structure de la table `billets`
-- --------------------------------------------------------

CREATE TABLE `billets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `reservation_id` int(11) NOT NULL,
  `type_billet` enum('PLEIN_TARIF','MOINS_18','DIX_HUIT_VINGTCINQ','HANDICAP') NOT NULL DEFAULT 'PLEIN_TARIF',
  `quantite` int(11) NOT NULL DEFAULT 1,
  `prix_unitaire` decimal(10,2) NOT NULL DEFAULT 0.00,
  `numero_billet` varchar(20) DEFAULT NULL COMMENT 'ex: ALT-20260322-001',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Structure de la table `commandes`
-- --------------------------------------------------------

CREATE TABLE `commandes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_email` varchar(191) NOT NULL COMMENT 'email compte ou invité',
  `total_prix` decimal(10,2) NOT NULL DEFAULT 0.00,
  `statut` enum('EN_ATTENTE','CONFIRMEE','ANNULEE') NOT NULL DEFAULT 'EN_ATTENTE',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `commandes` (`id`, `user_email`, `total_prix`, `statut`, `created_at`) VALUES
(1, 'zoor@netcourrier.com', 105.00, 'EN_ATTENTE', '2026-03-25 08:42:35'),
(2, 'zoor@netcourrier.com', 105.00, 'EN_ATTENTE', '2026-03-25 08:59:34'),
(3, 'zoor@netcourrier.com', 125.00, 'EN_ATTENTE', '2026-03-25 09:49:31'),
(4, 'zoor@netcourrier.com', 70.00, 'EN_ATTENTE', '2026-03-25 09:54:15'),
(5, 'zoor@netcourrier.com', 299.00, 'EN_ATTENTE', '2026-03-25 12:54:33'),
(6, 'contact.alter.exposition@gmail.com', 80.00, 'EN_ATTENTE', '2026-03-25 16:33:11'),
(7, 'contact.alter.exposition@gmail.com', 35.00, 'EN_ATTENTE', '2026-03-27 22:45:13');

-- --------------------------------------------------------
-- Structure de la table `commande_items`
-- --------------------------------------------------------

CREATE TABLE `commande_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `commande_id` int(11) NOT NULL,
  `produit_id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL COMMENT 'snapshot du nom au moment de la commande',
  `prix_unitaire` decimal(10,2) NOT NULL,
  `quantite` int(11) NOT NULL DEFAULT 1,
  `sous_total` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `commande_items` (`id`, `commande_id`, `produit_id`, `nom`, `prix_unitaire`, `quantite`, `sous_total`, `created_at`) VALUES
(1, 1, 2, 'T-Shirt ALTER Logo', 35.00, 3, 105.00, '2026-03-25 08:42:35'),
(2, 2, 2, 'T-Shirt ALTER Logo', 35.00, 3, 105.00, '2026-03-25 08:59:34'),
(3, 3, 2, 'T-Shirt ALTER Logo', 35.00, 1, 35.00, '2026-03-25 09:49:31'),
(4, 3, 3, 'Catalogue d\'exposition', 45.00, 2, 90.00, '2026-03-25 09:49:31'),
(5, 4, 2, 'T-Shirt ALTER Logo', 35.00, 2, 70.00, '2026-03-25 09:54:15'),
(6, 5, 1, 'Affiche ALTER', 29.90, 10, 299.00, '2026-03-25 12:54:33'),
(7, 6, 2, 'T-Shirt ALTER Logo', 35.00, 1, 35.00, '2026-03-25 16:33:11'),
(8, 6, 3, 'Catalogue d\'exposition', 45.00, 1, 45.00, '2026-03-25 16:33:11'),
(9, 7, 2, 'T-Shirt ALTER Logo', 35.00, 1, 35.00, '2026-03-27 22:45:13');

-- --------------------------------------------------------
-- Structure de la table `creneaux`
-- --------------------------------------------------------

CREATE TABLE `creneaux` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `heure` time NOT NULL COMMENT 'ex: 09:00:00',
  `capacite` int(11) NOT NULL DEFAULT 45,
  `actif` tinyint(1) NOT NULL DEFAULT 1 COMMENT '0 = creneau bloque',
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `creneaux` (`id`, `heure`, `capacite`, `actif`) VALUES
(1, '09:00:00', 45, 1),
(2, '10:00:00', 45, 1),
(3, '11:00:00', 45, 1),
(4, '12:00:00', 45, 1),
(5, '13:00:00', 45, 1),
(6, '14:00:00', 45, 1),
(7, '15:00:00', 45, 1),
(8, '16:00:00', 45, 1),
(9, '17:00:00', 45, 1),
(10, '18:00:00', 45, 1);

-- --------------------------------------------------------
-- Structure de la table `password_resets`
-- --------------------------------------------------------

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(191) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Structure de la table `product_variants`
-- --------------------------------------------------------

CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `couleur` varchar(50) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `product_variants` (`id`, `product_id`, `couleur`, `image_url`) VALUES
(1, 2, 'BLANC', '/assets/shop/TSHIRT_BLANC.webp'),
(2, 2, 'NOIR', '/assets/shop/TSHIRT_NOIR.webp'),
(3, 2, 'ROUGE', '/assets/shop/TSHIRT_ROUGE.webp'),
(4, 4, 'BLANC', '/assets/shop/TOTEBAG_BLANC.webp'),
(5, 4, 'NOIR', '/assets/shop/TOTEBAG_NOIR.webp'),
(6, 4, 'ROUGE', '/assets/shop/TOTEBAG_ROUGE.webp'),
(7, 5, 'BLANC', '/assets/shop/MUG_BLANC.webp'),
(8, 5, 'NOIR', '/assets/shop/MUG_NOIR.webp'),
(9, 5, 'ROUGE', '/assets/shop/MUG_ROUGE.webp'),
(10, 6, 'BLANC', '/assets/shop/SWEAT_BLANC.webp'),
(11, 6, 'NOIR', '/assets/shop/SWEAT_NOIR.webp'),
(12, 6, 'ROUGE', '/assets/shop/SWEAT_ROUGE.webp'),
(13, 1, 'AFFICHE 1', '/assets/shop/AFFICHE_1.webp'),
(14, 1, 'AFFICHE 2', '/assets/shop/AFFICHE_2.webp'),
(15, 1, 'AFFICHE 3', '/assets/shop/AFFICHE_3.webp'),
(16, 1, 'AFFICHE 4', '/assets/shop/AFFICHE_4.webp'),
(17, 1, 'AFFICHE 5', '/assets/shop/AFFICHE_5.webp');

-- --------------------------------------------------------
-- Structure de la table `produits`
-- --------------------------------------------------------

CREATE TABLE `produits` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) NOT NULL,
  `prix` decimal(10,2) NOT NULL,
  `categorie` enum('AFFICHES','VETEMENTS','LIVRES','ACCESSOIRES') NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `produits` (`id`, `nom`, `prix`, `categorie`, `description`, `image`, `created_at`) VALUES
(1, 'Affiche ALTER', 25.00, 'AFFICHES', NULL, '/assets/shop/AFFICHE_1.webp', '2026-03-21 19:48:11'),
(2, 'T-Shirt ALTER Logo', 22.00, 'VETEMENTS', NULL, '/assets/shop/TSHIRT_BLANC.webp', '2026-03-21 19:48:11'),
(3, 'Stickers', 4.00, 'ACCESSOIRES', NULL, '/assets/shop/STICKERS.webp', '2026-03-21 19:48:11'),
(4, 'Tote Bag', 15.00, 'ACCESSOIRES', NULL, '/assets/shop/TOTEBAG_BLANC.webp', '2026-03-21 19:48:11'),
(5, 'Mug Edition Limitee', 20.00, 'ACCESSOIRES', NULL, '/assets/shop/MUG_BLANC.webp', '2026-03-21 19:48:11'),
(6, 'Sweat-Shirt Akira Expo', 35.00, 'VETEMENTS', NULL, '/assets/shop/SWEAT_BLANC.webp', '2026-03-21 19:48:11');

-- --------------------------------------------------------
-- Structure de la table `reservations`
-- NOTE : pas de colonne total_prix (prix calcule depuis la table billets)
-- --------------------------------------------------------

CREATE TABLE `reservations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_email` varchar(191) NOT NULL,
  `places` int(11) NOT NULL,
  `reservation_date` date NOT NULL,
  `reservation_time` time NOT NULL,
  `annulation` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `reservations` (`id`, `user_email`, `places`, `reservation_date`, `reservation_time`, `annulation`, `created_at`) VALUES
(1, 'suhita.game@gmail.com', 1, '2026-03-15', '10:00:00', 1, '2026-03-15 16:50:35'),
(2, 'contact.alter.exposition@gmail.com', 1, '2026-03-22', '09:00:00', 1, '2026-03-16 08:30:20'),
(3, 'suhita.game@gmail.com', 1, '2026-03-22', '12:00:00', 1, '2026-03-16 09:44:15'),
(4, 'suhita.game@gmail.com', 1, '2026-03-22', '09:00:00', 1, '2026-03-16 09:49:24');

-- --------------------------------------------------------
-- Structure de la table `users`
-- --------------------------------------------------------

CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(191) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `nom` varchar(100) DEFAULT NULL,
  `prenom` varchar(100) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `users` (`id`, `email`, `password`, `role`, `nom`, `prenom`, `photo`, `created_at`) VALUES
(1, 'contact.alter.exposition@gmail.com', '$2y$10$5ZNloy8PuoFfRSjQ9LNkAuKQOwK4wpdmHluAp8ZMXxqrHCTc3zZJW', 'admin', 'ALTER', 'Exposition', '/alter/backend/public/uploads/photo_69b6ea404ce2f.png', '2026-03-15 13:03:20'),
(2, 'suhita.game@gmail.com', '$2y$10$wgExU.FpT2pOkqBqcmEW8uT4mDZjAyMIuVeprSpRbMb8kb6NAk44u', 'user', 'TEST', 'User', NULL, '2026-03-15 23:45:52');

-- --------------------------------------------------------
-- Vue v_disponibilites
-- --------------------------------------------------------

DROP TABLE IF EXISTS `v_disponibilites`;

CREATE ALGORITHM=UNDEFINED DEFINER=`madore`@`localhost` SQL SECURITY DEFINER VIEW `v_disponibilites`
AS SELECT
  `c`.`heure` AS `heure`,
  `c`.`capacite` AS `capacite`,
  `r`.`reservation_date` AS `date_visite`,
  coalesce(sum(`b`.`quantite`),0) AS `reservees`,
  `c`.`capacite` - coalesce(sum(`b`.`quantite`),0) AS `disponibles`
FROM (
  (`creneaux` `c`
  LEFT JOIN `reservations` `r` ON (cast(`r`.`reservation_time` as time) = `c`.`heure` AND `r`.`annulation` = 0))
  LEFT JOIN `billets` `b` ON (`b`.`reservation_id` = `r`.`id`)
)
WHERE `c`.`actif` = 1
GROUP BY `c`.`heure`, `c`.`capacite`, `r`.`reservation_date`;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
