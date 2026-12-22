<?php
declare(strict_types=1);

require_once __DIR__ . '/PostgresRepository.php';
require_once __DIR__ . '/HistorialModalidadRepository.php';

final class PropiedadRepository extends PostgresRepository
{
    public function __construct()
    {
        parent::__construct(
            'propiedades',
            [
                'codigo',
                'nombre',
                'tipo',
                'direccion',
                'ciudad',
                'provincia',
                'modalidad',
                'estado',
                'usuario_id',
                'created_at',
                'updated_at',
            ]
        );
    }

    public function buscarPorCodigo(string $codigo): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM propiedades WHERE UPPER(codigo) = UPPER(:codigo) LIMIT 1'
        );
        $stmt->execute([':codigo' => trim($codigo)]);
        $fila = $stmt->fetch();

        return is_array($fila) ? $this->normalizarFila($fila) : null;
    }

    public function listarPorUsuario(array $usuario): array
    {
        $rol = (string) ($usuario['rol'] ?? '');

        if ($rol === 'ADMIN_SISTEMA') {
            return $this->obtenerTodos();
        }

        $usuarioId = $this->enteroId($usuario['id'] ?? null);

        if ($usuarioId === null) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            'SELECT p.*
             FROM propiedades p
             INNER JOIN usuario_propiedades up ON up.propiedad_id = p.id
             WHERE up.usuario_id = :usuario_id
             ORDER BY p.id ASC'
        );
        $stmt->execute([':usuario_id' => $usuarioId]);
        $filas = $stmt->fetchAll();

        return array_map(
            fn (array $fila): array => $this->normalizarFila($fila),
            $filas
        );
    }

    public function asignarUsuario(
        string $propiedadId,
        string $usuarioId
    ): void {

        $propiedadEntero = $this->enteroId($propiedadId);
        $usuarioEntero = $this->enteroId($usuarioId);

        if ($propiedadEntero === null || $usuarioEntero === null) {
            return;
        }

        $stmt = $this->pdo->prepare(
            'INSERT INTO usuario_propiedades (usuario_id, propiedad_id)
             VALUES (:usuario_id, :propiedad_id)
             ON CONFLICT DO NOTHING'
        );

        $stmt->execute([
            ':usuario_id' => $usuarioEntero,
            ':propiedad_id' => $propiedadEntero,
        ]);
    }
}
