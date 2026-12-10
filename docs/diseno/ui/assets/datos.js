/* Datos de ejemplo del prototipo.
   Reproducen el estado de database/init.sql (3 usuarios, 10 propiedades)
   más contratos, inventario y movimientos coherentes con el MER-01.
   NO hay conexión a backend: todo es estático para la presentación. */

const DATOS = {
  usuarios: [
    { id: 1, nombre: 'Familia Propietaria',  rol: 'PROPIETARIO',     correo: 'propietario@inmobiliaria.local' },
    { id: 2, nombre: 'Carlos Gestor Temporal', rol: 'ADMIN_TEMPORAL', correo: 'admin.temporal@inmobiliaria.local' },
    { id: 3, nombre: 'Administrador Sistema', rol: 'ADMIN_SISTEMA',   correo: 'sysadmin@inmobiliaria.local' }
  ],

  propiedades: [
    { codigo:'PROP-01', nombre:'Departamento Norte 101', tipo:'DEPARTAMENTO',    direccion:'Av. República y Eloy Alfaro', estado:'RENTA_TEMPORAL',   propietario:'Familia Propietaria', administrador:'Carlos Gestor Temporal', canon:0,     comision:30, vence:'2027-05-31' },
    { codigo:'PROP-02', nombre:'Departamento Norte 102',  tipo:'DEPARTAMENTO',    direccion:'Av. República y Eloy Alfaro', estado:'RENTA_TEMPORAL',   propietario:'Familia Propietaria', administrador:'Carlos Gestor Temporal', canon:0,     comision:30, vence:'2027-05-31' },
    { codigo:'PROP-03', nombre:'Casa Familiar Cumbayá',   tipo:'CASA',            direccion:'Sector La Primavera, Cumbayá', estado:'RENTA_TRADICIONAL', propietario:'Familia Propietaria', administrador:'—',                    canon:650,   comision:25, vence:'2027-01-31' },
    { codigo:'PROP-04', nombre:'Local Comercial Centro 1', tipo:'LOCAL_COMERCIAL', direccion:'Calle Guayaquil y Espejo',     estado:'RENTA_TRADICIONAL', propietario:'Familia Propietaria', administrador:'—',                    canon:900,   comision:20, vence:'2027-01-08' },
    { codigo:'PROP-05', nombre:'Local Comercial Centro 2', tipo:'LOCAL_COMERCIAL', direccion:'Calle Guayaquil y Espejo',     estado:'LIBRE',             propietario:'Familia Propietaria', administrador:'—',                    canon:0,     comision:0,  vence:null },
    { codigo:'PROP-06', nombre:'Suite La Carolina',        tipo:'DEPARTAMENTO',    direccion:'Av. Shyris y Portugal',        estado:'RENTA_TEMPORAL',    propietario:'Familia Propietaria', administrador:'Carlos Gestor Temporal', canon:0,     comision:25, vence:'2026-12-31' },
    { codigo:'PROP-07', nombre:'Departamento Valle 201',   tipo:'DEPARTAMENTO',    direccion:'Av. General Rumiñahui',        estado:'RENTA_TRADICIONAL', propietario:'Familia Propietaria', administrador:'—',                    canon:480,   comision:20, vence:'2027-06-30' },
    { codigo:'PROP-08', nombre:'Departamento Valle 202',   tipo:'DEPARTAMENTO',    direccion:'Av. General Rumiñahui',        estado:'MANTENIMIENTO',     propietario:'Familia Propietaria', administrador:'—',                    canon:0,     comision:0,  vence:null },
    { codigo:'PROP-09', nombre:'Casa Rentera Sur',         tipo:'CASA',            direccion:'Sector El Recreo',             estado:'RENTA_TRADICIONAL', propietario:'Familia Propietaria', administrador:'—',                    canon:720,   comision:25, vence:'2027-03-31' },
    { codigo:'PROP-10', nombre:'Oficina / Local Carolina', tipo:'LOCAL_COMERCIAL', direccion:'Av. Amazonas y Naciones Unidas', estado:'ANTICRESIS',      propietario:'Familia Propietaria', administrador:'—',                    canon:0,     comision:20, vence:'2027-02-28' }
  ],

  contratos: [
    { id:'C-2026-014', propiedad:'PROP-03', tipo:'RENTA_TRADICIONAL',      firma:'2026-01-15', inicio:'2026-02-01', fin:'2027-01-31', canon:650,  garantia:0,     comision:25, estado:'VIGENTE',   pdf:'contrato_PROP-03_notaria.pdf',  hash:'9f2c41e7b8a0d3...', aviso:30 },
    { id:'C-2026-021', propiedad:'PROP-01', tipo:'ADMINISTRACION_TEMPORAL', firma:'2026-05-28', inicio:'2026-06-01', fin:'2027-05-31', canon:0,    garantia:0,     comision:30, estado:'VIGENTE',   pdf:'contrato_PROP-01_admin.pdf',    hash:'41ab77c2de90f1...', aviso:30 },
    { id:'C-2026-009', propiedad:'PROP-10', tipo:'ANTICRESIS',             firma:'2026-02-20', inicio:'2026-03-01', fin:'2027-02-28', canon:0,    garantia:24000, comision:20, estado:'VIGENTE',   pdf:'contrato_PROP-10_anticresis.pdf', hash:'c07d93a4b1e6f2...', aviso:30 },
    { id:'C-2025-047', propiedad:'PROP-04', tipo:'RENTA_TRADICIONAL',      firma:'2025-12-05', inicio:'2026-01-01', fin:'2027-01-08', canon:900,  garantia:0,     comision:20, estado:'VIGENTE',   pdf:'contrato_PROP-04_2025.pdf',     hash:'7be18f05cc2a39...', aviso:30 },
    { id:'C-2025-031', propiedad:'PROP-07', tipo:'RENTA_TRADICIONAL',      firma:'2025-06-12', inicio:'2025-07-01', fin:'2026-06-30', canon:480,  garantia:0,     comision:20, estado:'VENCIDO',   pdf:'contrato_PROP-07_2025.pdf',     hash:'5ad9e3bb70c418...', aviso:30 }
  ],

  inventario: [
    { id:1, propiedad:'PROP-01', descripcion:'Refrigeradora Samsung 2 puertas', categoria:'Electrodomésticos', cantidad:1, precio:620.00, estado:'NUEVO',   fecha:'2026-06-01', obs:'Incluida en el acta de entrega' },
    { id:2, propiedad:'PROP-01', descripcion:'Cocina 4 hornillas con extractor', categoria:'Electrodomésticos', cantidad:1, precio:380.00, estado:'BUENO',   fecha:'2026-06-01', obs:'' },
    { id:3, propiedad:'PROP-01', descripcion:'Juego de sala 3 cuerpos',          categoria:'Muebles',          cantidad:1, precio:540.00, estado:'BUENO',   fecha:'2026-06-01', obs:'Una funda con desgaste leve' },
    { id:4, propiedad:'PROP-01', descripcion:'Colchón 2 plazas',                 categoria:'Dormitorio',       cantidad:2, precio:180.00, estado:'REGULAR', fecha:'2026-06-01', obs:'Requiere rotación' },
    { id:5, propiedad:'PROP-01', descripcion:'Televisor LED 50"',                categoria:'Electrónica',      cantidad:1, precio:420.00, estado:'BUENO',   fecha:'2026-06-01', obs:'' },
    { id:6, propiedad:'PROP-03', descripcion:'Refrigeradora Indurama',            categoria:'Electrodomésticos', cantidad:1, precio:560.00, estado:'BUENO',   fecha:'2026-02-01', obs:'' },
    { id:7, propiedad:'PROP-03', descripcion:'Comedor 6 sillas',                 categoria:'Muebles',          cantidad:1, precio:700.00, estado:'REGULAR', fecha:'2026-02-01', obs:'Silla con reparación pendiente' }
  ],

  movimientos: [
    { id:1, propiedad:'PROP-01', fecha:'2026-11-03', tipo:'INGRESO', categoria:'RESERVA_TEMPORAL', descripcion:'Reserva Airbnb · 3 noches',      monto:420.00, prorrateo:100, comprobante:'comprobante_airbnb_1103.pdf' },
    { id:2, propiedad:'PROP-01', fecha:'2026-11-09', tipo:'INGRESO', categoria:'RESERVA_TEMPORAL', descripcion:'Reserva Booking · 5 noches',     monto:640.00, prorrateo:100, comprobante:'comprobante_booking_1109.pdf' },
    { id:3, propiedad:'PROP-01', fecha:'2026-11-15', tipo:'INGRESO', categoria:'RESERVA_TEMPORAL', descripcion:'Reserva directa · 3 noches',     monto:360.00, prorrateo:100, comprobante:null },
    { id:4, propiedad:'PROP-01', fecha:'2026-11-05', tipo:'EGRESO',  categoria:'LUZ',              descripcion:'Planilla Empresa Eléctrica',     monto:45.20,  prorrateo:50,  comprobante:'planilla_luz_nov.pdf' },
    { id:5, propiedad:'PROP-01', fecha:'2026-11-05', tipo:'EGRESO',  categoria:'AGUA',             descripcion:'Planilla EPMAPS',                monto:18.60,  prorrateo:50,  comprobante:'planilla_agua_nov.pdf' },
    { id:6, propiedad:'PROP-01', fecha:'2026-11-10', tipo:'EGRESO',  categoria:'ALICUOTA',         descripcion:'Alícuota edificio · noviembre',  monto:60.00,  prorrateo:100, comprobante:null },
    { id:7, propiedad:'PROP-01', fecha:'2026-11-12', tipo:'EGRESO',  categoria:'INTERNET',         descripcion:'Netlife · plan 200 Mbps',        monto:32.00,  prorrateo:100, comprobante:'factura_netlife.pdf' },
    { id:8, propiedad:'PROP-03', fecha:'2026-11-01', tipo:'INGRESO', categoria:'CANON_RENTA',      descripcion:'Canon noviembre · Arrendatario',  monto:650.00, prorrateo:100, comprobante:'recibo_011.pdf' },
    { id:9, propiedad:'PROP-03', fecha:'2026-11-07', tipo:'EGRESO',  categoria:'MANTENIMIENTO',    descripcion:'Reparación de bomba de agua',    monto:85.00,  prorrateo:100, comprobante:'factura_bomba.pdf' },
    { id:10, propiedad:'PROP-06', fecha:'2026-11-18', tipo:'INGRESO', categoria:'RESERVA_TEMPORAL', descripcion:'Reserva Airbnb · 4 noches', monto:560.00, prorrateo:100, comprobante:null }
  ],

  cierres: [
    { propiedad:'PROP-01', periodo:'2026-11', ingresos:1420.00, egresos:155.80, base:1420.00, comision:30, estado:'ABIERTO' },
    { propiedad:'PROP-03', periodo:'2026-11', ingresos:650.00,  egresos:85.00,  base:650.00,  comision:25, estado:'CERRADO' },
    { propiedad:'PROP-06', periodo:'2026-11', ingresos:560.00,  egresos:0.00,   base:560.00,  comision:25, estado:'ABIERTO' }
  ]
};

/* ---------- utilidades compartidas ---------- */
const dinero = n => '$' + Number(n).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ETIQUETA_ESTADO = {
  LIBRE:            ['LIBRE', 'ok'],
  MANTENIMIENTO:    ['Mantenimiento', 'alerta'],
  RENTA_TRADICIONAL:['Renta tradicional', 'info'],
  RENTA_TEMPORAL:   ['Renta temporal', 'info'],
  ANTICRESIS:       ['Anticresis', 'info'],
  VIGENTE:          ['Vigente', 'ok'],
  VENCIDO:          ['Vencido', 'alerta'],
  TERMINADO:        ['Terminado', 'neutro'],
  INGRESO:          ['Ingreso', 'ok'],
  EGRESO:           ['Egreso', 'alerta'],
  ABIERTO:          ['Abierto', 'info'],
  CERRADO:          ['Cerrado', 'neutro'],
  NUEVO:            ['Nuevo', 'ok'],
  BUENO:            ['Bueno', 'ok'],
  REGULAR:          ['Regular', 'alerta'],
  DANADO:           ['Dañado', 'peligro'],
  DADO_DE_BAJA:     ['Dado de baja', 'neutro']
};

function etiqueta(valor) {
  const par = ETIQUETA_ESTADO[valor] || [valor, 'neutro'];
  return `<span class="badge ${par[1]}">${par[0]}</span>`;
}

const porPropiedad = (lista, codigo) => lista.filter(x => x.propiedad === codigo);

function totales(codigo, periodo = '2026-11') {
  const movs = porPropiedad(DATOS.movimientos, codigo).filter(m => m.fecha.startsWith(periodo));
  const ingresos = movs.filter(m => m.tipo === 'INGRESO').reduce((s, m) => s + m.monto, 0);
  const egresos  = movs.filter(m => m.tipo === 'EGRESO').reduce((s, m) => s + m.monto, 0);
  const prop = DATOS.propiedades.find(p => p.codigo === codigo) || { comision: 0 };
  const base = ingresos;                       // RN-01/RN-02: base = ingresos del período
  const comision = +(base * prop.comision / 100).toFixed(2);
  const utilidad = +(ingresos - egresos - comision).toFixed(2);
  return { ingresos, egresos, base, comision, utilidad, movs };
}

function valorInventario(codigo) {
  return porPropiedad(DATOS.inventario, codigo).reduce((s, i) => s + i.cantidad * i.precio, 0);
}

/* ---------- navegación común ---------- */
const PANTALLAS = [
  { id:'',      archivo:'index.html',                 nombre:'Portada del prototipo', num:'INICIO' },
  { id:'PANT-01', archivo:'PANT-01_Propiedades.html', nombre:'Portafolio de propiedades', num:'PANT-01' },
  { id:'PANT-02', archivo:'PANT-02_Detalle_Propiedad.html', nombre:'Detalle de propiedad', num:'PANT-02' },
  { id:'PANT-03', archivo:'PANT-03_Contrato.html',    nombre:'Registrar contrato', num:'PANT-03' },
  { id:'PANT-04', archivo:'PANT-04_Inventario.html',  nombre:'Inventario y acta', num:'PANT-04' },
  { id:'PANT-05', archivo:'PANT-05_Movimientos.html', nombre:'Ingresos y egresos', num:'PANT-05' },
  { id:'PANT-06', archivo:'PANT-06_Cierre.html',      nombre:'Cierre y reportes', num:'PANT-06' }
];

function pintarNavegacion(actual) {
  const destino = document.querySelector('[data-nav]');
  if (!destino) return;
  destino.innerHTML =
    '<div class="grupo">Prototipo de interfaz</div>' +
    PANTALLAS.map(p =>
      `<a href="${p.archivo}" class="${p.id === actual ? 'activo' : ''}">
         <span class="num">${p.num}</span><span>${p.nombre}</span>
       </a>`).join('');
}

/* aviso de prototipo: ningún formulario envía datos */
function avisar(mensaje, tipo = 'info') {
  const caja = document.getElementById('aviso-flotante');
  if (!caja) return;
  caja.className = 'aviso ' + tipo + ' mt2';
  caja.innerHTML = `<span class="icono">${tipo === 'ok' ? '✓' : tipo === 'alerta' ? '!' : 'i'}</span><div>${mensaje}</div>`;
  caja.classList.remove('oculto');
}
