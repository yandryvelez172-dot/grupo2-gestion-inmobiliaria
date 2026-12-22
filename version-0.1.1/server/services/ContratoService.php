<?php
declare(strict_types=1);

require_once __DIR__ . '/../repositories/ContratoRepository.php';
require_once __DIR__ . '/../repositories/PropiedadRepository.php';
require_once __DIR__ . '/../utils/archivos.php';
require_once __DIR__ . '/../utils/seguridad.php';

final class ContratoService
{
    private $contratos;

    private $propiedades;

    public function __construct()
    {
        $this->contratos =
            new ContratoRepository();

        $this->propiedades =
            new PropiedadRepository();
    }

    public function listarPorPropiedad(
        string $propiedadId
    ): array {

        return $this->contratos
            ->listarPorPropiedad(
                $propiedadId
            );
    }

    public function listar(
        array $usuario
    ): array {

        $contratos = $this->contratos
            ->obtenerTodos();

        return array_values(
            array_filter(
                $contratos,
                static fn (array $contrato): bool =>
                    usuarioTieneAccesoPropiedad(
                        (string) (
                            $contrato['propiedad_id']
                            ?? ''
                        ),
                        $usuario
                    )
            )
        );
    }

    public function registrar(
        array $datos,
        array $archivo
    ): array {

        $propiedadId = (string) (
            $datos['propiedad_id'] ?? ''
        );

        if ($propiedadId === '') {

            throw new InvalidArgumentException(
                'Debe seleccionar una propiedad.'
            );
        }

        $propiedad =
            $this->propiedades
                ->buscarPorId(
                    $propiedadId
                );

        if ($propiedad === null) {

            throw new OutOfBoundsException(
                'La propiedad seleccionada no existe.'
            );
        }

        $fechaInicio =
            $datos['fecha_inicio'] ?? '';

        $fechaFin =
            $datos['fecha_fin'] ?? '';

        $inicio =
            DateTimeImmutable::createFromFormat(
                '!Y-m-d',
                $fechaInicio
            );

        $fin =
            DateTimeImmutable::createFromFormat(
                '!Y-m-d',
                $fechaFin
            );

        if (
            !$inicio ||
            !$fin ||
            $inicio->format('Y-m-d') !== $fechaInicio ||
            $fin->format('Y-m-d') !== $fechaFin ||
            $fin < $inicio
        ) {

            throw new InvalidArgumentException(
                'Las fechas del contrato no son válidas.'
            );
        }

        $canon =
            $this->validarMonto(
                $datos['canon'] ?? null,
                'canon'
            );

        $garantia =
            $this->validarMonto(
                $datos['garantia'] ?? 0,
                'garantía'
            );

        $tipo = strtoupper(
            trim(
                (string) (
                    $datos['tipo'] ?? ''
                )
            )
        );

        $tiposPermitidos = [
            'RENTA_TRADICIONAL',
            'RENTA_TEMPORAL',
            'ANTICRESIS'
        ];

        if (
            !in_array(
                $tipo,
                $tiposPermitidos,
                true
            )
        ) {

            throw new InvalidArgumentException(
                'El tipo de contrato no es válido.'
            );
        }

        $comision = null;

        if (
            isset($datos['comision']) &&
            $datos['comision'] !== ''
        ) {

            $comision =
                (int) $datos['comision'];

            if (
                !in_array(
                    $comision,
                    [20, 25, 30],
                    true
                )
            ) {

                throw new InvalidArgumentException(
                    'La comisión debe ser 20, 25 o 30 por ciento.'
                );
            }
        }

        if (
            in_array(
                $tipo,
                [
                    'RENTA_TEMPORAL',
                    'ANTICRESIS'
                ],
                true
            ) &&
            $comision === null
        ) {

            throw new InvalidArgumentException(
                'La comisión es obligatoria para esta modalidad.'
            );
        }

        if (
            $tipo === 'ANTICRESIS' &&
            $garantia <= 0
        ) {

            throw new InvalidArgumentException(
                'La garantía de anticresis debe ser mayor que cero.'
            );
        }

        $diasAviso = (int) (
            $datos['dias_aviso'] ?? 30
        );

        if (
            !in_array(
                $diasAviso,
                [15, 30],
                true
            )
        ) {

            throw new InvalidArgumentException(
                'Los días de aviso deben ser 15 o 30.'
            );
        }

        $documento =
            Archivos::guardarContrato(
                $archivo
            );

        $contrato = [
            'numero_contrato' =>
                $this->generarNumero(),

            'propiedad_id' =>
                $propiedadId,

            'tipo' =>
                $tipo,

            'fecha_inicio' =>
                $fechaInicio,

            'fecha_fin' =>
                $fechaFin,

            'canon' =>
                $canon,

            'garantia' =>
                $garantia,

            'comision' =>
                $comision,

            'dias_aviso' =>
                $diasAviso,

            'documento' =>
                $documento,

            'estado' =>
                $this->calcularEstado(
                    $fechaFin
                ),

            'created_at' =>
                date('Y-m-d H:i:s')
        ];

        return $this->contratos
            ->crear(
                $contrato
            );
    }

    public function alertas(
        int $dias,
        ?array $usuario = null
    ): array {

        if (
            $dias < 1 ||
            $dias > 365
        ) {

            throw new InvalidArgumentException(
                'El período de alerta debe estar entre 1 y 365 días.'
            );
        }

        $hoy =
            new DateTimeImmutable(
                'today'
            );

        $limite =
            $hoy->modify(
                "+{$dias} days"
            );

        $resultado = [];

        foreach (
            $this->contratos
                ->obtenerTodos()
            as $contrato
        ) {

            if (empty($contrato['fecha_fin'])) {
                continue;
            }

            if (
                $usuario !== null &&
                !usuarioTieneAccesoPropiedad(
                    (string) (
                        $contrato['propiedad_id']
                        ?? ''
                    ),
                    $usuario
                )
            ) {
                continue;
            }

            try {

                $fechaFin =
                    new DateTimeImmutable(
                        $contrato['fecha_fin']
                    );

            } catch (Throwable $e) {

                continue;
            }

            if (
                $fechaFin < $hoy ||
                $fechaFin > $limite
            ) {
                continue;
            }

            $contrato['dias_restantes'] =
                (int) $hoy
                    ->diff($fechaFin)
                    ->format('%a');

            $resultado[] = $contrato;
        }

        return $resultado;
    }

    private function validarMonto(
        $valor,
        string $nombre
    ): float {

        if (!is_numeric($valor)) {

            throw new InvalidArgumentException(
                "El campo {$nombre} debe ser numérico."
            );
        }

        $monto = (float) $valor;

        if (
            !is_finite($monto) ||
            $monto < 0
        ) {

            throw new InvalidArgumentException(
                "El campo {$nombre} no puede ser negativo."
            );
        }

        if (
            round($monto, 2) !== $monto
        ) {

            throw new InvalidArgumentException(
                "El campo {$nombre} admite máximo dos decimales."
            );
        }

        return round(
            $monto,
            2
        );
    }

    private function calcularEstado(
        string $fin
    ): string {

        $hoy = date('Y-m-d');

        if ($hoy > $fin) {
            return 'VENCIDO';
        }

        return 'VIGENTE';
    }

    private function generarNumero(): string
    {
        return
            'CONT-' .
            date('YmdHis') .
            '-' .
            strtoupper(
                bin2hex(
                    random_bytes(2)
                )
            );
    }
}