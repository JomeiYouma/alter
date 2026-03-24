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
        // Nettoie l'URI (enlève la queryString) et s'assure qu'on match depuis /api/...
        $parsedUri = parse_url($requestUri, PHP_URL_PATH);

        // Enlève le préfixe du dossier backend/public (calculé automatiquement)
        $basePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
        if (strpos($parsedUri, $basePath) === 0) {
            $parsedUri = substr($parsedUri, strlen($basePath));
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
