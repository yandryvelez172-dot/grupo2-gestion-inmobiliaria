<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once SERVER_PATH . '/utils/respuestas.php';
require_once SERVER_PATH . '/utils/seguridad.php';

/*
|--------------------------------------------------------------------------
| Inicialización de sesión
|--------------------------------------------------------------------------
*/

function iniciarSesionAplicacion(): void
{
    if (
        session_status() === PHP_SESSION_NONE
    ) {
        session_start();
    }
}

/*
|--------------------------------------------------------------------------
| Método HTTP actual
|--------------------------------------------------------------------------
*/

function obtenerMetodo(): string
{
    return strtoupper(
        $_SERVER['REQUEST_METHOD']
        ?? 'GET'
    );
}

/*
|--------------------------------------------------------------------------
| Obtención de identificadores
|--------------------------------------------------------------------------
*/

function obtenerIdRuta(
    string $nombre
): ?string {

    $valor =
        $_GET[$nombre]
        ?? null;

    if (
        !is_string($valor) ||
        trim($valor) === ''
    ) {
        return null;
    }

    return trim($valor);
}

/*
|--------------------------------------------------------------------------
| Validación de método HTTP
|--------------------------------------------------------------------------
|
| Permite:
|
| exigirMetodo('GET');
|
| exigirMetodo(
|     'POST',
|     'PUT',
|     'PATCH'
| );
|
*/

function exigirMetodo(
    string ...$permitidos
): void {

    $metodo =
        obtenerMetodo();

    if (
        !in_array(
            $metodo,
            $permitidos,
            true
        )
    ) {

        Respuestas::error(
            'Método HTTP no permitido.',
            405
        );
    }
}