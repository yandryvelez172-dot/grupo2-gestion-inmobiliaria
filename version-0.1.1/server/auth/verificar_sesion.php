<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/respuestas.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Respuestas::error(
        'Método HTTP no permitido.',
        405
    );
}

session_start();

/*
|--------------------------------------------------------------------------
| Usuario no autenticado
|--------------------------------------------------------------------------
*/

if (
    !isset($_SESSION['usuario']) ||
    !isset($_SESSION['usuario']['id'])
) {

    if (empty($_SESSION['csrf_token'])) {

        $_SESSION['csrf_token'] = bin2hex(
            random_bytes(32)
        );
    }

    Respuestas::exito(
        [
            'autenticado' => false,
            'csrf_token' => $_SESSION['csrf_token']
        ],
        'No existe una sesión autenticada.'
    );
}

/*
|--------------------------------------------------------------------------
| Expiración por inactividad
|--------------------------------------------------------------------------
*/

$ultimaActividad = (int) (
    $_SESSION['ultima_actividad'] ?? 0
);

if (
    $ultimaActividad > 0 &&
    (time() - $ultimaActividad) > SESSION_LIFETIME
) {

    session_unset();

    $_SESSION = [];

    session_destroy();

    Respuestas::exito(
        [
            'autenticado' => false
        ],
        'La sesión ha expirado.'
    );
}

/*
|--------------------------------------------------------------------------
| Renovar actividad
|--------------------------------------------------------------------------
*/

$_SESSION['ultima_actividad'] = time();

/*
|--------------------------------------------------------------------------
| Garantizar CSRF
|--------------------------------------------------------------------------
*/

if (empty($_SESSION['csrf_token'])) {

    $_SESSION['csrf_token'] = bin2hex(
        random_bytes(32)
    );
}

/*
|--------------------------------------------------------------------------
| Respuesta exitosa
|--------------------------------------------------------------------------
*/

Respuestas::exito(
    [
        'autenticado' => true,
        'usuario' => $_SESSION['usuario'],
        'csrf_token' => $_SESSION['csrf_token']
    ],
    'Sesión válida.'
);