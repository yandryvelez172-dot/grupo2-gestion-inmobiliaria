<?php
declare(strict_types=1);

require_once __DIR__ . '/PostgresRepository.php';

final class ContratoRepository extends PostgresRepository
{
    public function __construct()
    {
        parent::__construct(
            'contratos',
            [
                'numero_contrato',
                'propiedad_id',
                'tipo',
                'fecha_inicio',
                'fecha_fin',
                'canon',
                'garantia',
                'comision',
                'dias_aviso',
                'estado',
                'created_at',
            ]
        );
    }

    public function obtenerTodos(): array
    {
        $stmt = $this->pdo->query(
            $this->consultaBase() . ' ORDER BY c.id ASC'
        );

        return array_map(
            fn (array $fila): array => $this->hidratarContrato($fila),
            $stmt->fetchAll()
        );
    }

    public function buscarPorId($id): ?array
    {
        $idEntero = $this->enteroId($id);

        if ($idEntero === null) {
            return null;
        }

        $stmt = $this->pdo->prepare(
            $this->consultaBase() . ' WHERE c.id = :id LIMIT 1'
        );
        $stmt->execute([':id' => $idEntero]);
        $fila = $stmt->fetch();

        return is_array($fila) ? $this->hidratarContrato($fila) : null;
    }

    public function crear(array $datos): array
    {
        $documento = is_array($datos['documento'] ?? null)
            ? $datos['documento']
            : null;

        unset($datos['documento']);

        $this->pdo->beginTransaction();

        try {
            $creado = parent::crear($datos);

            if ($documento !== null) {
                $sha256 = null;
                $ruta = (string) ($documento['ruta'] ?? '');
                if ($ruta !== '' && is_file($ruta)) {
                    $hash = hash_file('sha256', $ruta);
                    $sha256 = $hash !== false ? $hash : null;
                }

                $stmtDoc = $this->pdo->prepare(
                    'INSERT INTO contrato_documentos
                     (contrato_id, nombre, nombre_original, ruta, mime, tamano, sha256, fecha_carga)
                     VALUES
                     (:contrato_id, :nombre, :nombre_original, :ruta, :mime, :tamano, :sha256, :fecha_carga)'
                );
                $stmtDoc->execute([
                    ':contrato_id' => (int) $creado['id'],
                    ':nombre' => (string) ($documento['nombre'] ?? ''),
                    ':nombre_original' => (string) ($documento['nombre_original'] ?? ''),
                    ':ruta' => $ruta,
                    ':mime' => (string) ($documento['mime'] ?? 'application/pdf'),
                    ':tamano' => (int) ($documento['tamano'] ?? 0),
                    ':sha256' => $sha256,
                    ':fecha_carga' => (string) ($documento['fecha_carga'] ?? date('Y-m-d H:i:s')),
                ]);
            }

            $this->pdo->commit();
        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        return $this->buscarPorId($creado['id']) ?? $creado;
    }

    public function listarPorPropiedad(string $propiedadId): array
    {
        $idEntero = $this->enteroId($propiedadId);

        if ($idEntero === null) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            $this->consultaBase() . ' WHERE c.propiedad_id = :propiedad_id ORDER BY c.id ASC'
        );
        $stmt->execute([':propiedad_id' => $idEntero]);

        return array_map(
            fn (array $fila): array => $this->hidratarContrato($fila),
            $stmt->fetchAll()
        );
    }

    public function listarVigentes(): array
    {
        $hoy = date('Y-m-d');

        $stmt = $this->pdo->prepare(
            $this->consultaBase() .
            " WHERE c.fecha_inicio <= :hoy
                AND c.fecha_fin >= :hoy
                AND UPPER(c.estado) = 'VIGENTE'
              ORDER BY c.id ASC"
        );
        $stmt->execute([':hoy' => $hoy]);

        return array_map(
            fn (array $fila): array => $this->hidratarContrato($fila),
            $stmt->fetchAll()
        );
    }

    public function buscarPorNumero(string $numero): ?array
    {
        $stmt = $this->pdo->prepare(
            $this->consultaBase() . ' WHERE c.numero_contrato = :numero LIMIT 1'
        );
        $stmt->execute([':numero' => $numero]);
        $fila = $stmt->fetch();

        return is_array($fila) ? $this->hidratarContrato($fila) : null;
    }

    private function consultaBase(): string
    {
        return 'SELECT c.*,
                       cd.nombre AS doc_nombre,
                       cd.nombre_original AS doc_nombre_original,
                       cd.ruta AS doc_ruta,
                       cd.mime AS doc_mime,
                       cd.tamano AS doc_tamano,
                       cd.sha256 AS doc_sha256,
                       cd.fecha_carga AS doc_fecha_carga
                FROM contratos c
                LEFT JOIN contrato_documentos cd ON cd.contrato_id = c.id';
    }

    private function hidratarContrato(array $fila): array
    {
        $documento = null;

        if (!empty($fila['doc_ruta'])) {
            $documento = [
                'nombre' => (string) ($fila['doc_nombre'] ?? ''),
                'nombre_original' => (string) ($fila['doc_nombre_original'] ?? ''),
                'ruta' => (string) $fila['doc_ruta'],
                'mime' => (string) ($fila['doc_mime'] ?? 'application/pdf'),
                'tamano' => (int) ($fila['doc_tamano'] ?? 0),
                'sha256' => $fila['doc_sha256'] ?? null,
                'fecha_carga' => (string) ($fila['doc_fecha_carga'] ?? ''),
            ];
        }

        unset(
            $fila['doc_nombre'],
            $fila['doc_nombre_original'],
            $fila['doc_ruta'],
            $fila['doc_mime'],
            $fila['doc_tamano'],
            $fila['doc_sha256'],
            $fila['doc_fecha_carga']
        );

        $fila = $this->normalizarFila($fila);
        $fila['canon'] = isset($fila['canon']) ? (float) $fila['canon'] : 0.0;
        $fila['garantia'] = isset($fila['garantia']) ? (float) $fila['garantia'] : 0.0;
        $fila['comision'] = $fila['comision'] !== null ? (float) $fila['comision'] : null;
        $fila['dias_aviso'] = isset($fila['dias_aviso']) ? (int) $fila['dias_aviso'] : 30;
        $fila['documento'] = $documento;

        return $fila;
    }
}
