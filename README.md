# Grupo #2 — Sistema Web de Gestión Inmobiliaria

Proyecto semestral de **Modelos de Procesos de Desarrollo de Software** (Ingeniería en Software — 4.º nivel), aplicando los procesos de **ISO/IEC/IEEE 12207:2026** y referencias documentales complementarias (**ISO/IEC/IEEE 29148:2018** e **ISO/IEC/IEEE 15289:2019**).

## Integrantes y roles

- **Sofi:** Revisión de norma/guía, unificación documental, formato, coherencia y versión final.
- **Vicky:** Stakeholders, reglas de negocio, historias de usuario, RF/RNF, matriz de trazabilidad, glosario y referencias.
- **Mateo:** Cronograma en MS Project, EDT/WBS, seguimiento de hitos e incrementos y control de avance.
- **Roberto:** Configuración de GitHub, arquitectura inicial, modelo conceptual de BD y backend del Incremento 1.
- **Yandry:** Apoyo en GitHub, modelo lógico/físico y PostgreSQL, Docker/entorno local/infraestructura y reportes/exportaciones.

## Alcance del sistema

- **Módulos (6):** Portafolio y modalidades de renta (tradicional, temporal, anticresis), liquidación de comisiones (20%, 25%, 30%), gestión de contratos notarizados en PDF, inventario valorizado, flujo de caja (ingresos/egresos) y reportes mensuales con utilidad neta y cierre de mes.
- **Base de datos:** PostgreSQL 17 (valores monetarios con `NUMERIC`/`DECIMAL`; metadatos/rutas en BD y archivos PDF en almacenamiento persistente externo).
- **Infraestructura:** Contenerización con Docker y Docker Compose para despliegue en VPS DigitalOcean (Ubuntu Server 22.04 x64, 1 vCPU compartida, 1 GB RAM, 25 GB SSD), manteniendo intactos los puertos 80/443 usados por Apache2.

## Estructura del repositorio

```text
.
├── README.md
├── Dockerfile                  # Imagen base PostgreSQL 17-alpine con init.sql
├── docker-compose.yml          # Servicio de base de datos local
├── .env.example                # Variables de entorno de ejemplo
├── database/
│   └── init.sql                # Script de inicialización de la BD
├── docs/                       # Entregables y documentación del proyecto
│   ├── Grupo2_Acta_Inicio.pdf
│   ├── Grupo2_SRS.pdf
│   ├── Grupo2_DAS.pdf
│   ├── Grupo2_DADS.pdf
│   ├── Grupo2_RV.pdf
│   ├── Grupo2_RVAL.pdf
│   └── diseno/
├── modelos/                    # Modelos y diagramas (Draw.io)
│   ├── contexto/               # Diagrama de contexto
│   ├── actividades/            # Diagramas de actividades
│   ├── MER_Sistema_Gestion_Inmobiliaria.drawio
│   ├── Modelo Lógico.drawio
│   ├── DCOMP-01_Componentes.drawio
│   ├── DD-01_Despliegue_Sistema_Inmobiliaria.drawio
│   ├── DS-01_Liquidacion_Comisiones_Cierre.drawio
│   └── UC-01_a_UC-06_Diagrama_Casos_de_Uso.drawio
├── version-0.1.1/              # Prototipo/versión web del sistema
│   ├── index.html
│   ├── paginas/                # Pantallas del sistema
│   ├── estilos/
│   ├── script/
│   └── server/
├── evidencias/                 # Respaldos de elicitación y avance
└── Capturas/                   # Capturas de apoyo
```

## Prototipo web (`version-0.1.1`)

Pantallas incluidas:

- `login.html` — Inicio de sesión.
- `PANT-01_Propiedades.html` — Portafolio de propiedades y modalidades.
- `PANT-02_Detalle_Propiedad.html` — Detalle de propiedad.
- `PANT-03_Contrato.html` — Gestión de contratos.
- `PANT-04_Inventario.html` — Inventario valorizado.
- `PANT-05_Ingresos_Egresos.html` — Flujo de caja (ingresos/egresos).
- `PANT-06_Cierre_Reportes.html` — Cierre mensual y reportes.

El código se organiza en `paginas/` (vistas), `estilos/`, `script/` (lógica cliente) y `server/` (API, autenticación, configuración, repositorios, servicios y utilidades).

## Modelo de datos (base)

El script `database/init.sql` define las tablas principales:

- `usuarios`
- `propiedades`
- `contratos`
- `inventario_items`
- `informes_reservas_mensuales`
- `movimientos_financieros`
- `cierres_mensuales`

## Ejecución local (base de datos con Docker)

Requisitos: Docker y Docker Compose.

1. (Opcional) Crear un archivo `.env` a partir de `.env.example` y ajustar credenciales.
2. Levantar el servicio de base de datos:

   ```bash
   docker compose up -d
   ```

3. PostgreSQL queda disponible en `localhost:5432` (según la configuración de `docker-compose.yml`). En el primer arranque se ejecuta `database/init.sql`.

Para detener el entorno:

```bash
docker compose down
```

> Nota: Las credenciales incluidas en `docker-compose.yml` son de uso local/desarrollo. Cámbialas antes de cualquier despliegue.

## Documentación y evidencias

- **Acta de inicio:** `docs/Grupo2_Acta_Inicio.pdf`
- **SRS:** `docs/Grupo2_SRS.pdf`
- **Arquitectura/diseño:** `docs/Grupo2_DAS.pdf`, `docs/Grupo2_DADS.pdf`
- **Verificación/validación:** `docs/Grupo2_RV.pdf`, `docs/Grupo2_RVAL.pdf`
- **Diagramas fuente:** carpeta `modelos/` (archivos `.drawio`)
- **Evidencias de elicitación y avance:** carpeta `evidencias/`

## Estado

Repositorio académico en evolución. La versión actual del prototipo web se encuentra en `version-0.1.1/`.
