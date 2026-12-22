<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/respuestas.php';

function exigirSesion(): array
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    if (
        !isset($_SESSION['usuario']) ||
        !isset($_SESSION['usuario']['id']) ||
        !isset($_SESSION['usuario']['rol'])
    ) {
        Respuestas::noAutorizado();
    }

    $ultimaActividad =
        $_SESSION['ultima_actividad'] ?? 0;

    if (
        $ultimaActividad > 0 &&
        (time() - $ultimaActividad) > SESSION_LIFETIME
    ) {

        session_unset();

        session_destroy();

        Respuestas::noAutorizado();
    }

    $_SESSION['ultima_actividad'] = time();

    return $_SESSION['usuario'];
}

function exigirRoles(
    array $rolesPermitidos
): array {

    $usuario = exigirSesion();

    if (
        !in_array(
            $usuario['rol'],
            $rolesPermitidos,
            true
        )
    ) {
        Respuestas::prohibido();
    }

    return $usuario;
}

function usuarioActual(): ?array
{
    if (
        session_status() === PHP_SESSION_NONE
    ) {
        session_start();
    }

    return $_SESSION['usuario'] ?? null;
}

function usuarioTieneAccesoPropiedad(
    string $propiedadId,
    array $usuario
): bool {

    if (
        $usuario['rol'] === 'ADMIN_SISTEMA'
    ) {
        return true;
    }

    $asignadas = array_map(
        'strval',
        (array) (
            $usuario['propiedades_asignadas']
            ?? []
        )
    );

    return in_array(
        (string) $propiedadId,
        $asignadas,
        true
    );
}

function exigirAccesoPropiedad(
    string $propiedadId,
    array $usuario
): void {

    if (
        !usuarioTieneAccesoPropiedad(
            $propiedadId,
            $usuario
        )
    ) {
        Respuestas::prohibido();
    }
}
