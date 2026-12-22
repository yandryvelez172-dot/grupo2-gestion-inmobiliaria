<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/rutas.php';
require_once __DIR__ . '/../utils/seguridad.php';
require_once __DIR__ . '/../utils/peticiones.php';

require_once __DIR__ . '/../repositories/RepositoryInterface.php';
require_once __DIR__ . '/../repositories/PostgresRepository.php';

require_once __DIR__ . '/../repositories/PropiedadRepository.php';
require_once __DIR__ . '/../repositories/ContratoRepository.php';
require_once __DIR__ . '/../repositories/MovimientoRepository.php';

exigirMetodo('GET');

exigirSesion();

ejecutarControlador(function (): array {

    $usuario = usuarioActual();

    $propiedadRepository = new PropiedadRepository();
    $contratoRepository = new ContratoRepository();
    $movimientoRepository = new MovimientoRepository();

    $propiedades = $propiedadRepository->listarPorUsuario(
        $usuario
    );

    $contratos = [];
    $movimientos = [];

    foreach ($propiedades as $propiedad) {

        $idPropiedad = (string) (
            $propiedad['id'] ?? ''
        );

        if ($idPropiedad === '') {
            continue;
        }

        foreach (
            $contratoRepository->listarPorPropiedad(
                $idPropiedad
            ) as $contrato
        ) {
            $contratos[] = $contrato;
        }

        foreach (
            $movimientoRepository->listarPorPropiedad(
                $idPropiedad
            ) as $movimiento
        ) {
            $movimientos[] = $movimiento;
        }
    }

    $totalIngresos = 0.0;
    $totalEgresos = 0.0;

    foreach ($movimientos as $movimiento) {

        $monto = (float) (
            $movimiento['monto'] ?? 0
        );

        $tipo = strtoupper(
            (string) (
                $movimiento['tipo'] ?? ''
            )
        );

        if ($tipo === 'INGRESO') {
            $totalIngresos += $monto;
        }

        if ($tipo === 'EGRESO') {
            $totalEgresos += $monto;
        }
    }

    $contratosVigentes = array_filter(
        $contratos,
        function ($contrato) {

            return strtoupper(
                (string) (
                    $contrato['estado'] ?? ''
                )
            ) === 'VIGENTE';
        }
    );

    $alertas = [];

    $hoy = new DateTimeImmutable('today');

    $propiedadesPorId = [];

    foreach ($propiedades as $propiedad) {
        $propiedadesPorId[(string) ($propiedad['id'] ?? '')] = $propiedad;
    }

    foreach ($contratos as $contrato) {

        if (empty($contrato['fecha_fin'])) {
            continue;
        }

        try {

            $fechaFin = new DateTimeImmutable(
                $contrato['fecha_fin']
            );

        } catch (Throwable $e) {

            continue;
        }

        $diasRestantes =
            (int) $hoy
                ->diff($fechaFin)
                ->format('%r%a');

        if (
            $diasRestantes >= 0 &&
            $diasRestantes <= 30
        ) {

            $alertas[] = [
                'tipo' => 'VENCIMIENTO_CONTRATO',
                'contrato_id' =>
                    $contrato['id'] ?? '',
                'numero' =>
                    $contrato['numero_contrato'] ?? '',
                'propiedad_id' =>
                    $contrato['propiedad_id'] ?? '',
                'propiedad_nombre' => (function () use (
                    $propiedadesPorId,
                    $contrato
                ): string {
                    $propiedad = $propiedadesPorId[
                        (string) ($contrato['propiedad_id'] ?? '')
                    ] ?? null;

                    if ($propiedad === null) {
                        return 'Propiedad';
                    }

                    return (string) (
                        $propiedad['nombre']
                        ?? $propiedad['codigo']
                        ?? $propiedad['direccion']
                        ?? 'Propiedad'
                    );
                })(),
                'fecha_fin' =>
                    $fechaFin->format('Y-m-d'),
                'dias_restantes' =>
                    $diasRestantes
            ];
        }
    }

    return [

        'usuario' => [
            'id' =>
                $usuario['id'] ?? '',
            'nombre' =>
                $usuario['nombre'] ?? '',
            'email' =>
                $usuario['email'] ?? '',
            'rol' =>
                $usuario['rol'] ?? ''
        ],

        'indicadores' => [
            'total_propiedades' =>
                count($propiedades),

            'total_contratos' =>
                count($contratos),

            'contratos_vigentes' =>
                count($contratosVigentes),

            'total_ingresos' =>
                round(
                    $totalIngresos,
                    2
                ),

            'total_egresos' =>
                round(
                    $totalEgresos,
                    2
                ),

            'balance' =>
                round(
                    $totalIngresos -
                    $totalEgresos,
                    2
                )
        ],

        'alertas' => $alertas,

        'propiedades_recientes' => array_slice(
            array_reverse($propiedades),
            0,
            5
        ),

        'incremento_ii' => [
            'disponible' => false,
            'mensaje' =>
                'Los cierres mensuales y reportes automatizados están pendientes de implementación.'
        ]
    ];
});