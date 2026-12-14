<?php
namespace App;

class Router {
    protected $routes = [];

    public function get($uri, $controller, $method) {
        $this->routes['GET'][$uri] = ['controller' => $controller, 'method' => $method];
    }

    public function post($uri, $controller, $method) {
        $this->routes['POST'][$uri] = ['controller' => $controller, 'method' => $method];
    }

    public function dispatch($requestUri, $requestMethod) {
        // Strip the query string
        $parsedUri = parse_url($requestUri, PHP_URL_PATH);

        // Every route starts with /api/, so keep everything from /api onwards.
        // This works in dev (URI = /alter/.../backend/public/api/produits)
        // and in production on O2Switch (URI = /api/produits).
        $apiPos = strpos($parsedUri, '/api');
        if ($apiPos !== false) {
            $parsedUri = substr($parsedUri, $apiPos);
        }

        if ($parsedUri === '') {
            $parsedUri = '/';
        }

        if (isset($this->routes[$requestMethod][$parsedUri])) {
            $route = $this->routes[$requestMethod][$parsedUri];
            $controllerName = $route['controller'];
            $methodName = $route['method'];
            $controller = new $controllerName();
            $controller->$methodName();
        } else {
            http_response_code(404);
            echo json_encode(["message" => "Route non trouvée", "status" => "error", "route" => $parsedUri]);
        }
    }
}
