-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Mar 29, 2026 at 12:51 AM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `alter_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `billets`
--

DROP TABLE IF EXISTS `billets`;
CREATE TABLE IF NOT EXISTS `billets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `type_billet` enum('PLEIN_TARIF','MOINS_18','DIX_HUIT_VINGTCINQ','HANDICAP') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PLEIN_TARIF',
  `quantite` int NOT NULL DEFAULT '1',
  `prix_unitaire` decimal(10,2) NOT NULL DEFAULT '0.00',
  `numero_billet` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'ex: ALT-20260322-001',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `reservation_id` (`reservation_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `creneaux`
--

DROP TABLE IF EXISTS `creneaux`;
CREATE TABLE IF NOT EXISTS `creneaux` (
  `id` int NOT NULL AUTO_INCREMENT,
  `heure` time NOT NULL COMMENT 'ex: 09:00:00',
  `capacite` int NOT NULL DEFAULT '45',
  `actif` tinyint(1) NOT NULL DEFAULT '1' COMMENT '0 = créneau bloqué',
  PRIMARY KEY (`id`),
  UNIQUE KEY `heure` (`heure`)
) ENGINE=MyISAM AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `creneaux`
--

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

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `couleur` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`)
) ENGINE=MyISAM AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `couleur`, `image_url`) VALUES
(1, 2, 'BLANC', '/assets/shop/TSHIRT_BLANC.jpg'),
(2, 2, 'NOIR', '/assets/shop/TSHIRT_NOIR.jpg'),
(3, 2, 'ROUGE', '/assets/shop/TSHIRT_ROUGE.jpg'),
(4, 4, 'BLANC', '/assets/shop/TOTEBAG_BLANC.jpg'),
(5, 4, 'NOIR', '/assets/shop/TOTEBAG_NOIR.jpg'),
(6, 4, 'ROUGE', '/assets/shop/TOTEBAG_ROUGE.jpg'),
(7, 5, 'BLANC', '/assets/shop/MUG_BLANC.jpg'),
(8, 5, 'NOIR', '/assets/shop/MUG_NOIR.jpg'),
(9, 5, 'ROUGE', '/assets/shop/MUG_ROUGE.jpg'),
(10, 6, 'BLANC', '/assets/shop/SWEAT_BLANC.jpg'),
(11, 6, 'NOIR', '/assets/shop/SWEAT_NOIR.jpg'),
(12, 6, 'ROUGE', '/assets/shop/SWEAT_ROUGE.jpg'),
(13, 1, 'AFFICHE 1', '/assets/shop/AFFICHE_1.jpg'),
(14, 1, 'AFFICHE 2', '/assets/shop/AFFICHE_2.jpg'),
(15, 1, 'AFFICHE 3', '/assets/shop/AFFICHE_3.jpg'),
(16, 1, 'AFFICHE 4', '/assets/shop/AFFICHE_4.jpg'),
(17, 1, 'AFFICHE 5', '/assets/shop/AFFICHE_5.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `produits`
--

DROP TABLE IF EXISTS `produits`;
CREATE TABLE IF NOT EXISTS `produits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prix` decimal(10,2) NOT NULL,
  `categorie` enum('AFFICHES','VÊTEMENTS','LIVRES','ACCESSOIRES') COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `produits`
--

INSERT INTO `produits` (`id`, `nom`, `prix`, `categorie`, `description`, `image`, `created_at`) VALUES
(1, 'Affiche ALTER', 29.90, 'AFFICHES', NULL, '/assets/shop/AFFICHE_1.jpg', '2026-03-21 19:48:11'),
(2, 'T-Shirt ALTER Logo', 35.00, 'VÊTEMENTS', NULL, '/assets/shop/TSHIRT_BLANC.jpg', '2026-03-21 19:48:11'),
(3, 'Stickers', 4.00, 'ACCESSOIRES', NULL, '/assets/shop/STICKERS.jpg', '2026-03-21 19:48:11'),
(4, 'Tote Bag', 18.00, 'ACCESSOIRES', NULL, '/assets/shop/TOTEBAG_BLANC.jpg', '2026-03-21 19:48:11'),
(5, 'Mug Édition Limitée', 22.00, 'ACCESSOIRES', NULL, '/assets/shop/MUG_BLANC.jpg', '2026-03-21 19:48:11'),
(6, 'Sweat-Shirt Akira Expo', 22.00, 'VÊTEMENTS', NULL, '/assets/shop/SWEAT_BLANC.jpg', '2026-03-21 19:48:11');

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
CREATE TABLE IF NOT EXISTS `reservations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `places` int NOT NULL,
  `reservation_date` date NOT NULL,
  `reservation_time` time NOT NULL,
  `annulation` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_email` (`user_email`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reservations`
--

INSERT INTO `reservations` (`id`, `user_email`, `places`, `reservation_date`, `reservation_time`, `annulation`, `created_at`) VALUES
(1, 'suhita.game@gmail.com', 1, '2026-03-15', '10:00:00', 1, '2026-03-15 16:50:35'),
(2, 'contact.alter.exposition@gmail.com', 1, '2026-03-22', '09:00:00', 1, '2026-03-16 08:30:20'),
(3, 'suhita.game@gmail.com', 1, '2026-03-22', '12:00:00', 1, '2026-03-16 09:44:15'),
(4, 'suhita.game@gmail.com', 1, '2026-03-22', '09:00:00', 1, '2026-03-16 09:49:24');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('user','admin') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'user',
  `nom` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prenom` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `role`, `nom`, `prenom`, `photo`, `created_at`) VALUES
(1, 'contact.alter.exposition@gmail.com', '$2y$10$5ZNloy8PuoFfRSjQ9LNkAuKQOwK4wpdmHluAp8ZMXxqrHCTc3zZJW', 'admin', 'ALTER', 'Exposition', '/alter/backend/public/uploads/photo_69b6ea404ce2f.png', '2026-03-15 13:03:20'),
(2, 'suhita.game@gmail.com', '$2y$10$wgExU.FpT2pOkqBqcmEW8uT4mDZjAyMIuVeprSpRbMb8kb6NAk44u', 'user', 'TEST', 'User', NULL, '2026-03-15 23:45:52');

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_disponibilites`
-- (See below for the actual view)
--
DROP VIEW IF EXISTS `v_disponibilites`;
CREATE TABLE IF NOT EXISTS `v_disponibilites` (
`capacite` int
,`date_visite` date
,`disponibles` decimal(33,0)
,`heure` time
,`reservees` decimal(32,0)
);

-- --------------------------------------------------------

--
-- Structure for view `v_disponibilites`
--
DROP TABLE IF EXISTS `v_disponibilites`;

DROP VIEW IF EXISTS `v_disponibilites`;
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_disponibilites`  AS SELECT `c`.`heure` AS `heure`, `c`.`capacite` AS `capacite`, `r`.`reservation_date` AS `date_visite`, coalesce(sum(`b`.`quantite`),0) AS `reservees`, (`c`.`capacite` - coalesce(sum(`b`.`quantite`),0)) AS `disponibles` FROM ((`creneaux` `c` left join `reservations` `r` on(((cast(`r`.`reservation_time` as time) = `c`.`heure`) and (`r`.`annulation` = 0)))) left join `billets` `b` on((`b`.`reservation_id` = `r`.`id`))) WHERE (`c`.`actif` = 1) GROUP BY `c`.`heure`, `c`.`capacite`, `r`.`reservation_date` ;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
