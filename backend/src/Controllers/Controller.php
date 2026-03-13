<?php
namespace App\Controllers;

class Controller {
    protected function jsonResponse($data, $status = 200) {
        http_response_code($status);
        echo json_encode($data);
        exit();
    }

    protected function getPostData() {
        return json_decode(file_get_contents('php://input'), true);
    }

    public function ping() {
        $this->jsonResponse(['message' => 'pong', 'status' => 'success']);
    }
}
