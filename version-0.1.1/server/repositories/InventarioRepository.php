<?php
declare(strict_types=1);

require_once __DIR__ . '/PostgresRepository.php';

final class InventarioRepository extends PostgresRepository
{
    public function __construct()
    {
        parent::__construct(
            'inventario_items',
            [
                'propiedad_id',
                'nombre',
                'descripcion',
                'cantidad',
                'precio_unitario',
                'estado',
                'created_at',
                'updated_at',
            ]
        );
    }

    public function listarPorPropiedad(string $propiedadId): array
    {
        $idEntero = $this->enteroId($propiedadId);

        if ($idEntero === null) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            'SELECT * FROM inventario_items WHERE propiedad_id = :propiedad_id ORDER BY id ASC'
        );
        $stmt->execute([':propiedad_id' => $idEntero]);

        return array_map(
            fn (array $fila): array => $this->normalizarFila($fila),
            $stmt->fetchAll()
        );
    }

    /**
     * Inserta varios ítems dentro de una única transacción.
     *
     * @param array<int, array<string, mixed>> $items
     * @return array<int, array<string, mixed>>
     */
    public function crearVarios(array $items): array
    {
        $this->pdo->beginTransaction();

        try {
            $creados = [];

            foreach ($items as $item) {
                $creados[] = $this->crear($item);
            }

            $this->pdo->commit();
        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $e;
        }

        return $creados;
    }

    public function calcularTotalValorizado(string $propiedadId): float
    {
        $idEntero = $this->enteroId($propiedadId);

        if ($idEntero === null) {
            return 0.0;
        }

        $stmt = $this->pdo->prepare(
            'SELECT COALESCE(ROUND(SUM(cantidad * precio_unitario), 2), 0) AS total
             FROM inventario_items
             WHERE propiedad_id = :propiedad_id'
        );
        $stmt->execute([':propiedad_id' => $idEntero]);
        $fila = $stmt->fetch();

        return round((float) ($fila['total'] ?? 0), 2);
    }

    protected function normalizarFila(array $fila): array
    {
        $fila = parent::normalizarFila($fila);

        if (isset($fila['cantidad'])) {
            $fila['cantidad'] = (int) $fila['cantidad'];
        }

        if (isset($fila['precio_unitario'])) {
            $fila['precio_unitario'] = (float) $fila['precio_unitario'];
        }

        return $fila;
    }
}
