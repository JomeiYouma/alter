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

        // Sur O2Switch, SCRIPT_NAME vaut /api/public/index.php → dirname = /api/public
        // On enlève uniquement /public (pas /api) pour que les routes /api/... matchent
        $scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
        // Si le dossier physique est quelque chose comme /api/public, strip seulement /public
        if (preg_match('#^(.*?/api)/public$#', $scriptDir, $m)) {
            $basePath = $m[1]; // garde le préfixe /api si sous-dossier
        } else {
            // En dev (XAMPP) SCRIPT_NAME peut être /alter/alter/backend/public/index.php
            $basePath = $scriptDir;
        }

        if ($basePath !== '' && strpos($parsedUri, $basePath) === 0) {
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
