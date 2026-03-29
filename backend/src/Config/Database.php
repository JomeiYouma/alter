<?php
namespace App\Config;

class Database {
    private $host;
    private $port;
    private $db_name;
    private $username;
    private $password;
    public $conn;

    public function __construct() {
        $this->host = $_ENV['DB_HOST'] ?? "127.0.0.1";
        $this->port = $_ENV['DB_PORT'] ?? "3306";
        $this->db_name = $_ENV['DB_NAME'] ?? "alter_db";
        $this->username = $_ENV['DB_USER'] ?? "root";
        $this->password = $_ENV['DB_PASS'] ?? "";
    }

    public function getConnection() {
        $this->conn = null;
        try {
            $dsn = "mysql:host={$this->host};port={$this->port};dbname={$this->db_name};charset=utf8mb4";
            $this->conn = new \PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        } catch(\PDOException $exception) {
            http_response_code(500);
            echo json_encode(['error' => 'DB connection failed', 'detail' => $exception->getMessage()]);
            exit;
        }
        return $this->conn;
    }
}
