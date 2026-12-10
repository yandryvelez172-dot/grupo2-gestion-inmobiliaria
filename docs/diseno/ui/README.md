# Prototipo de interfaz — PANT-01 a PANT-06

Borrador estático (HTML + CSS + JavaScript, sin dependencias) del Sistema Web de Gestión
Inmobiliaria. Corresponde a la sección **§8 Diseño de interfaces de usuario** del DADS v0.1.

## Cómo abrirlo

Doble clic en `index.html`. No requiere servidor, instalación ni internet.

Si se prefiere servirlo por HTTP (por ejemplo, para presentarlo desde el celular o en otra PC):

```bash
python3 -m http.server 8000 --directory docs/diseno/ui
```

## Pantallas

| Archivo | PANT | Actor | Requisitos |
|---|---|---|---|
| `PANT-01_Propiedades.html` | PANT-01 | Propietario | RF-01–RF-05, RNF-01, UC-01 |
| `PANT-02_Detalle_Propiedad.html` | PANT-02 | Propietario | RF-03, RF-05, RF-08, RF-10, UC-01 |
| `PANT-03_Contrato.html` | PANT-03 | Administrador | RF-06–RF-08, RNF-04, UC-02 |
| `PANT-04_Inventario.html` | PANT-04 | Administrador | RF-10, RF-11, RNF-02, UC-03 |
| `PANT-05_Movimientos.html` | PANT-05 | Administrador | RF-12, RF-13, RNF-02, RNF-03, UC-04 |
| `PANT-06_Cierre.html` | PANT-06 | Propietario | RF-15–RF-18, RNF-06, UC-06 |

`index.html` es la portada y sirve de índice durante la presentación.

## Paleta de colores

Los cuatro colores institucionales están definidos como variables CSS en `:root`
(`assets/estilos.css`). Todo el prototipo consume esos tokens; no hay colores sueltos
en el HTML.

| Token | Color | Uso |
|---|---|---|
| `--marino` | `#123458` | barra superior, botones primarios, texto fuerte |
| `--acento` | `#4E8D9C` | navegación activa, gráficos, foco de campos |
| `--verde` | `#85C79A` | indicador de sesión y refuerzo del estado correcto |
| `--destello` | `#EDF7BD` | sello de portada y logotipo |

A partir de esos cuatro se derivan bordes, hover y fondos suaves (por mezcla con blanco
o negro). Los estados usan tonos armónicos: verde oscuro `#2F6B4C` para correcto, oliva
`#55600F` sobre lima para advertencia y `#96343C` para error de validación (único tono
fuera de la paleta, necesario para distinguir un fallo). Todos los pares texto/fondo
cumplen contraste **WCAG AA**.

## Qué se puede demostrar en la exposición

1. **PANT-01** — filtros por modalidad y disponibilidad, indicadores del período y alerta de
   contratos que vencen en 30 días (RN-09).
2. **PANT-02** — cambio de propiedad, pestañas de contratos, inventario valorizado y movimientos.
3. **PANT-03** — validación en línea: fecha de fin anterior al inicio, campo vacío y archivo
   mayor a 10 MB (400 / 413 / 415).
4. **PANT-04** — edición de cantidad y precio con recálculo del total (RNF-02).
5. **PANT-05** — cambio de propiedad a `PROP-03` para mostrar el **bloqueo por período cerrado**
   (RNF-03) y el prorrateo de gastos compartidos.
6. **PANT-06** — cálculo de comisión y utilidad neta, confirmación del cierre y exportaciones.

## Qué es real y qué es simulado

**Real:** navegación, campos, catálogos, estados, reglas de validación visibles y los cálculos
aritméticos (comisión 20/25/30 %, utilidad neta, valorización de inventario).

**Simulado:** autenticación, persistencia, carga de archivos, generación de PDF/XLSX/CSV, envío
de formularios y bloqueo por trigger. Cada botón muestra el mensaje que devolvería la API
(201, 400, 409, 413, 415).

## Datos

`assets/datos.js` reproduce el estado de `database/init.sql`: 3 usuarios, 10 propiedades
(PROP-01 … PROP-10) y los catálogos del esquema, más contratos, inventario y movimientos de
ejemplo coherentes con `MER-01` y el DAS.

## Estructura

```
docs/diseno/ui/
├── index.html                  portada e índice
├── PANT-0X_*.html              seis pantallas
└── assets/
    ├── estilos.css             sistema visual (una sola hoja)
    ├── datos.js                datos de ejemplo y utilidades
    └── app.js                  navegación, filtros, pestañas y validaciones
```

## Correspondencia con el DADS

El DADS §8 registra estas pantallas con extensión `.svg` en la columna *Ruta fuente*.
Este borrador usa `.html` navegable; si se adopta como evidencia definitiva, conviene
actualizar esa columna a los nombres de archivo de esta carpeta.
