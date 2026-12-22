<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';

final class Archivos
{
    private const MIME_PDF = [
        'application/pdf'
    ];

    private const MIME_COMPROBANTES = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    private static function validarArchivo(
        array $archivo,
        array $mimesPermitidos,
        array $extensionesPermitidas
    ): array {

        if (
            !isset($archivo['error']) ||
            is_array($archivo['error'])
        ) {
            throw new InvalidArgumentException(
                'Archivo no válido.'
            );
        }

        if (
            $archivo['error'] !== UPLOAD_ERR_OK
        ) {
            throw new RuntimeException(
                self::mensajeErrorCarga(
                    (int) $archivo['error']
                )
            );
        }

        if (
            !isset(
                $archivo['tmp_name'],
                $archivo['name'],
                $archivo['size']
            ) ||
            !is_uploaded_file(
                $archivo['tmp_name']
            )
        ) {
            throw new InvalidArgumentException(
                'La carga del archivo no es válida.'
            );
        }

        if (
            (int) $archivo['size'] <= 0
        ) {
            throw new InvalidArgumentException(
                'El archivo está vacío.'
            );
        }

        if (
            (int) $archivo['size'] >
            MAX_FILE_SIZE
        ) {
            throw new InvalidArgumentException(
                'El archivo supera el tamaño máximo permitido de 10 MB.'
            );
        }

        $extension = strtolower(
            pathinfo(
                (string) $archivo['name'],
                PATHINFO_EXTENSION
            )
        );

        if (
            !in_array(
                $extension,
                $extensionesPermitidas,
                true
            )
        ) {
            throw new InvalidArgumentException(
                'Extensión de archivo no permitida.'
            );
        }

        $finfo = new finfo(
            FILEINFO_MIME_TYPE
        );

        $mime = $finfo->file(
            $archivo['tmp_name']
        );

        if (
            !in_array(
                $mime,
                $mimesPermitidos,
                true
            )
        ) {
            throw new InvalidArgumentException(
                'El tipo real del archivo no está permitido.'
            );
        }

        return [
            'extension' => $extension,
            'mime' => $mime,
            'tamano' => (int) $archivo['size']
        ];
    }

    private static function mensajeErrorCarga(
        int $codigo
    ): string {

        switch ($codigo) {

            case UPLOAD_ERR_INI_SIZE:
            case UPLOAD_ERR_FORM_SIZE:
                return 'El archivo supera el tamaño permitido.';

            case UPLOAD_ERR_PARTIAL:
                return 'El archivo se cargó parcialmente.';

            case UPLOAD_ERR_NO_FILE:
                return 'No se recibió ningún archivo.';

            case UPLOAD_ERR_NO_TMP_DIR:
                return 'No existe el directorio temporal.';

            case UPLOAD_ERR_CANT_WRITE:
                return 'No se pudo escribir el archivo.';

            case UPLOAD_ERR_EXTENSION:
                return 'Una extensión del servidor rechazó el archivo.';

            default:
                return 'Ocurrió un error al cargar el archivo.';
        }
    }

    private static function guardar(
        array $archivo,
        string $directorio,
        array $mimes,
        array $extensiones
    ): array {

        $validacion =
            self::validarArchivo(
                $archivo,
                $mimes,
                $extensiones
            );

        if (!is_dir($directorio)) {

            if (
                !mkdir(
                    $directorio,
                    0750,
                    true
                )
                &&
                !is_dir($directorio)
            ) {

                throw new RuntimeException(
                    'No se pudo crear el directorio de almacenamiento.'
                );
            }
        }

        $nombre =
            bin2hex(
                random_bytes(24)
            )
            . '.'
            . $validacion['extension'];

        $destino =
            rtrim(
                $directorio,
                DIRECTORY_SEPARATOR
            )
            . DIRECTORY_SEPARATOR
            . $nombre;

        if (
            !move_uploaded_file(
                $archivo['tmp_name'],
                $destino
            )
        ) {

            throw new RuntimeException(
                'No se pudo almacenar el archivo.'
            );
        }

        @chmod(
            $destino,
            0640
        );

        return [
            'nombre' => $nombre,
            'nombre_original' => basename(
                (string) $archivo['name']
            ),
            'ruta' => $destino,
            'mime' => $validacion['mime'],
            'tamano' => $validacion['tamano'],
            'fecha_carga' =>
                date('Y-m-d H:i:s')
        ];
    }

    public static function guardarContrato(
        array $archivo
    ): array {

        return self::guardar(
            $archivo,
            CONTRACTS_PATH,
            self::MIME_PDF,
            ['pdf']
        );
    }

    public static function guardarComprobante(
        array $archivo
    ): array {

        return self::guardar(
            $archivo,
            RECEIPTS_PATH,
            self::MIME_COMPROBANTES,
            [
                'pdf',
                'jpg',
                'jpeg',
                'png',
                'webp'
            ]
        );
    }

    public static function guardarActa(
        array $archivo
    ): array {

        return self::guardar(
            $archivo,
            ACTS_PATH,
            self::MIME_PDF,
            ['pdf']
        );
    }

    public static function eliminar(
        string $ruta
    ): bool {

        $base = realpath(
            DOCUMENTS_PATH
        );

        $archivo = realpath(
            $ruta
        );

        if (
            $base === false ||
            $archivo === false
        ) {
            return false;
        }

        $prefijo =
            rtrim(
                $base,
                DIRECTORY_SEPARATOR
            )
            . DIRECTORY_SEPARATOR;

        if (
            substr(
                $archivo,
                0,
                strlen($prefijo)
            ) !== $prefijo
        ) {
            return false;
        }

        return
            is_file($archivo)
            &&
            unlink($archivo);
    }
}