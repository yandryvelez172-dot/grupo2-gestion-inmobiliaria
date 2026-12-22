<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/respuestas.php';
require_once __DIR__ . '/../repositories/UsuarioRepository.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Respuestas::error(
        'Método HTTP no permitido.',
        405
    );
}

session_start();

/*
|--------------------------------------------------------------------------
| Protección CSRF
|--------------------------------------------------------------------------
*/

$tokenEnviado = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
$tokenSesion = $_SESSION['csrf_token'] ?? '';

if (
    $tokenSesion === '' ||
    $tokenEnviado === '' ||
    !hash_equals($tokenSesion, $tokenEnviado)
) {
    Respuestas::error(
        'Solicitud no válida.',
        403
    );
}

/*
|--------------------------------------------------------------------------
| Lectura de JSON
|--------------------------------------------------------------------------
*/

$entrada = json_decode(
    file_get_contents('php://input'),
    true
);

if (!is_array($entrada)) {
    Respuestas::error(
        'Formato de solicitud inválido.',
        400
    );
}

$email = trim(
    (string) ($entrada['email'] ?? $entrada['correo'] ?? '')
);

$password = (string) (
    $entrada['password'] ?? $entrada['contrasena'] ?? ''
);

if (
    $email === '' ||
    $password === ''
) {
    Respuestas::error(
        'Debe ingresar correo y contraseña.',
        400
    );
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    Respuestas::error(
        'Debe ingresar correo y contraseña.',
        400
    );
}

/*
|--------------------------------------------------------------------------
| Búsqueda del usuario
|--------------------------------------------------------------------------
*/

$repository = new UsuarioRepository();

$usuario = $repository->buscarPorCorreo(
    $email
);

/*
|--------------------------------------------------------------------------
| Validación de credenciales
|--------------------------------------------------------------------------
*/

if (
    $usuario === null ||
    !isset($usuario['password_hash']) ||
    !password_verify(
        $password,
        $usuario['password_hash']
    ) ||
    !($usuario['activo'] ?? false)
) {
    Respuestas::error(
        'Credenciales incorrectas o usuario inactivo.',
        401
    );
}

/*
|--------------------------------------------------------------------------
| Roles admitidos
|--------------------------------------------------------------------------
*/

$rolesValidos = [
    'PROPIETARIO',
    'ADMIN_EXTERNO',
    'ADMIN_SISTEMA'
];

if (
    !in_array(
        $usuario['rol'] ?? '',
        $rolesValidos,
        true
    )
) {
    Respuestas::error(
        'La cuenta no tiene un rol válido.',
        403
    );
}

/*
|--------------------------------------------------------------------------
| Protección contra fijación de sesión
|--------------------------------------------------------------------------
*/

session_regenerate_id(true);

/*
|--------------------------------------------------------------------------
| Datos de sesión
|--------------------------------------------------------------------------
*/

$_SESSION['usuario'] = [
    'id' => (string) ($usuario['id'] ?? ''),
    'nombre' => (string) ($usuario['nombre'] ?? ''),
    'email' => (string) ($usuario['email'] ?? ''),
    'rol' => (string) ($usuario['rol'] ?? ''),
    'propiedades_asignadas' => is_array(
        $usuario['propiedades_asignadas'] ?? null
    )
        ? $usuario['propiedades_asignadas']
        : []
];

$_SESSION['ultima_actividad'] = time();

/*
|--------------------------------------------------------------------------
| Renovación de CSRF
|--------------------------------------------------------------------------
*/

$_SESSION['csrf_token'] = bin2hex(
    random_bytes(32)
);

/*
|--------------------------------------------------------------------------
| Respuesta
|--------------------------------------------------------------------------
*/

Respuestas::exito(
    [
        'usuario' => $_SESSION['usuario'],
        'csrf_token' => $_SESSION['csrf_token']
    ],
    'Inicio de sesión correcto.'
);