<?php
namespace App\Config;

use DateTime;

class JWT
{
    /**
     * Build a signed HS256 token. A validity of 0 leaves iat/exp untouched (used by check()).
     */
    public function generate(array $header, array $payload, string $secret, int $validity = 86400): string
    {
        if ($validity > 0) {
            $now = new DateTime();
            $expiration = $now->getTimestamp() + $validity;
            $payload['iat'] = $now->getTimestamp();
            $payload['exp'] = $expiration;
        }

        $base64Header = base64_encode(json_encode($header));
        $base64Payload = base64_encode(json_encode($payload));

        $base64Header = str_replace(['+', '/', '='], ['-', '_', ''], $base64Header);
        $base64Payload = str_replace(['+', '/', '='], ['-', '_', ''], $base64Payload);

        $secret = base64_encode($secret);
        $signature = hash_hmac('sha256', $base64Header . '.' . $base64Payload, $secret, true);
        $base64Signature = base64_encode($signature);
        $signature = str_replace(['+', '/', '='], ['-', '_', ''], $base64Signature);

        return $base64Header . '.' . $base64Payload . '.' . $signature;
    }

    /**
     * Check the signature by re-signing header + payload.
     */
    public function check(string $token, string $secret): bool
    {
        $header = $this->getHeader($token);
        $payload = $this->getPayload($token);
        $verifToken = $this->generate($header, $payload, $secret, 0);
        return $token === $verifToken;
    }

    /**
     * Decode the token header.
     */
    public function getHeader(string $token)
    {
        $array = explode('.', $token);
        return json_decode(base64_decode($array[0]), true);
    }

    /**
     * Decode the token payload.
     */
    public function getPayload(string $token)
    {
        $array = explode('.', $token);
        return json_decode(base64_decode($array[1]), true);
    }

    /**
     * Check the exp claim.
     */
    public function isExpired(string $token): bool
    {
        $payload = $this->getPayload($token);
        $now = new DateTime();
        return $payload['exp'] < $now->getTimestamp();
    }

    /**
     * Check the token format (three base64url segments).
     */
    public function isValid(string $token): bool
    {
        return preg_match(
            '/^[a-zA-Z0-9\-\_\=]+\.[a-zA-Z0-9\-\_\=]+\.[a-zA-Z0-9\-\_\=]+$/',
            $token
        ) === 1;
    }
}
