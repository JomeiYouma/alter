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
        // Nettoie l'URI (enlève la queryString)
        $parsedUri = parse_url($requestUri, PHP_URL_PATH);

        // Toutes nos routes commencent par /api/
        // On normalise l'URI en extrayant tout à partir de /api
        // → fonctionne en dev (URI = /alter/.../backend/public/api/produits)
        // → ET en prod O2Switch (URI = /api/produits)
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
