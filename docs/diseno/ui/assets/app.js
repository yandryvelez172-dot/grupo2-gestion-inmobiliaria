/* Comportamiento del prototipo. Todo es simulado: no hay peticiones al backend. */

document.addEventListener('DOMContentLoaded', () => {
  const pagina = document.body.dataset.pantalla || '';
  pintarNavegacion(pagina);
  const inicializadores = {
    'PANT-01': iniciarPropiedades,
    'PANT-02': iniciarDetalle,
    'PANT-03': iniciarContrato,
    'PANT-04': iniciarInventario,
    'PANT-05': iniciarMovimientos,
    'PANT-06': iniciarCierre
  };
  if (inicializadores[pagina]) inicializadores[pagina]();
  conectarAccionesGenerales();
});

/* ---------------- PANT-01 · Portafolio ---------------- */
function iniciarPropiedades() {
  pintarIndicadoresPortafolio();
  const filtroModalidad = document.getElementById('filtro-modalidad');
  const filtroEstado = document.getElementById('filtro-estado');
  const busqueda = document.getElementById('filtro-texto');
  const aplicar = () => pintarTablaPropiedades();
  [filtroModalidad, filtroEstado].forEach(el => el && el.addEventListener('change', aplicar));
  busqueda && busqueda.addEventListener('input', aplicar);
  aplicar();
  pintarAlertasVencimiento();
}

function pintarIndicadoresPortafolio() {
  const activas = DATOS.propiedades.filter(p => !['LIBRE', 'MANTENIMIENTO'].includes(p.estado)).length;
  const ingresos = DATOS.propiedades.reduce((s, p) => s + totales(p.codigo).ingresos, 0);
  const egresos  = DATOS.propiedades.reduce((s, p) => s + totales(p.codigo).egresos, 0);
  const utilidad = DATOS.propiedades.reduce((s, p) => s + totales(p.codigo).utilidad, 0);
  const poner = (id, texto) => { const el = document.getElementById(id); if (el) el.textContent = texto; };
  poner('kpi-activas', activas + ' de 10');
  poner('kpi-ingresos', dinero(ingresos));
  poner('kpi-egresos', dinero(egresos));
  poner('kpi-utilidad', dinero(utilidad));
  const barra = document.getElementById('barra-utilidad');
  if (barra) barra.style.width = Math.max(4, Math.min(100, (utilidad / (ingresos || 1)) * 100)) + '%';
}

function pintarTablaPropiedades() {
  const texto = (document.getElementById('filtro-texto')?.value || '').toLowerCase().trim();
  const modalidad = document.getElementById('filtro-modalidad')?.value || '';
  const estado = document.getElementById('filtro-estado')?.value || '';
  const cuerpo = document.getElementById('cuerpo-propiedades');
  if (!cuerpo) return;

  const filas = DATOS.propiedades.filter(p => {
    const coincideTexto = !texto || (p.nombre + ' ' + p.codigo + ' ' + p.direccion).toLowerCase().includes(texto);
    const coincideModalidad = !modalidad || p.estado === modalidad;
    const coincideEstado = !estado ||
      (estado === 'DISPONIBLE' && ['LIBRE', 'MANTENIMIENTO'].includes(p.estado)) ||
      (estado === 'OCUPADA' && !['LIBRE', 'MANTENIMIENTO'].includes(p.estado));
    return coincideTexto && coincideModalidad && coincideEstado;
  });

  cuerpo.innerHTML = filas.map(p => `
    <tr>
      <td>
        <span class="principal">${p.nombre}</span>
        <span class="secundario">${p.codigo} · ${p.direccion}</span>
      </td>
      <td>${etiqueta(p.estado)}</td>
      <td>${p.tipo.charAt(0) + p.tipo.slice(1).toLowerCase().replace('_', ' ')}</td>
      <td class="num">${p.canon ? dinero(p.canon) : '<span class="gris">—</span>'}</td>
      <td class="num">${p.comision ? p.comision + ' %' : '<span class="gris">—</span>'}</td>
      <td>${p.vence ? `<span class="codigo">${p.vence}</span>` : '<span class="gris">Sin contrato</span>'}</td>
      <td class="derecha">
        <a class="btn pequeno" href="PANT-02_Detalle_Propiedad.html?prop=${p.codigo}">Ver detalle</a>
      </td>
    </tr>`).join('');

  const contador = document.getElementById('contador-propiedades');
  if (contador) contador.textContent = `Mostrando ${filas.length} de ${DATOS.propiedades.length} propiedades`;
  const vacio = document.getElementById('sin-resultados');
  if (vacio) vacio.classList.toggle('oculto', filas.length > 0);
}

function pintarAlertasVencimiento() {
  const contenedor = document.getElementById('alertas-vencimiento');
  if (!contenedor) return;
  const hoy = new Date('2026-12-09');
  const alertas = DATOS.propiedades
    .filter(p => p.vence)
    .map(p => ({ ...p, dias: Math.round((new Date(p.vence) - hoy) / 86400000) }))
    .filter(p => p.dias >= 0 && p.dias <= 30)
    .sort((a, b) => a.dias - b.dias);

  contenedor.innerHTML = alertas.length ? alertas.map(a => `
    <div class="aviso alerta">
      <span class="icono">!</span>
      <div><strong>${a.nombre} · vence en ${a.dias} días</strong>
      Contrato con aviso de 30 días (RN-09). Enviar notificación al propietario antes del ${a.vence}.</div>
    </div>`).join('') :
    '<div class="aviso ok"><span class="icono">✓</span><div>Sin contratos por vencer en los próximos 30 días.</div></div>';
}

/* ---------------- PANT-02 · Detalle ---------------- */
function iniciarDetalle() {
  const parametro = new URLSearchParams(location.search).get('prop');
  const seleccion = document.getElementById('selector-propiedad');
  if (seleccion) {
    seleccion.innerHTML = DATOS.propiedades.map(p =>
      `<option value="${p.codigo}" ${p.codigo === parametro ? 'selected' : ''}>${p.codigo} · ${p.nombre}</option>`).join('');
    seleccion.addEventListener('change', e => {
      location.search = '?prop=' + e.target.value;
    });
  }
  const codigo = DATOS.propiedades.some(p => p.codigo === parametro) ? parametro : 'PROP-03';
  pintarFichaPropiedad(codigo);
  iniciarPestanas();
}

function pintarFichaPropiedad(codigo) {
  const p = DATOS.propiedades.find(x => x.codigo === codigo);
  const t = totales(codigo);
  const contrato = DATOS.contratos.filter(c => c.propiedad === codigo).sort((a, b) => b.fin.localeCompare(a.fin))[0];
  const inv = porPropiedad(DATOS.inventario, codigo);
  const movs = porPropiedad(DATOS.movimientos, codigo);

  const poner = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  poner('ficha-titulo', p.nombre);
  poner('ficha-sub', `${p.codigo} · ${p.direccion}`);
  poner('ficha-estado', etiqueta(p.estado));

  poner('datos-propiedad', `
    <div><dt>Tipo</dt><dd>${p.tipo.replace('_', ' ').toLowerCase()}</dd></div>
    <div><dt>Propietario</dt><dd>${p.propietario}</dd></div>
    <div><dt>Administrador</dt><dd>${p.administrador}</dd></div>
    <div><dt>Comisión pactada</dt><dd>${p.comision ? p.comision + ' %' : 'No aplica'}</dd></div>
    <div><dt>Canon mensual</dt><dd>${p.canon ? dinero(p.canon) : 'No aplica'}</dd></div>
    <div><dt>Inventario valorizado</dt><dd>${dinero(valorInventario(codigo))}</dd></div>
    <div class="ancho"><dt>Contrato vigente</dt><dd>${contrato ? contrato.id + ' · hasta ' + contrato.fin : 'Sin contrato registrado'}</dd></div>`);

  poner('kpi-detalle-ingresos', dinero(t.ingresos));
  poner('kpi-detalle-egresos', dinero(t.egresos));
  poner('kpi-detalle-utilidad', dinero(t.utilidad));

  poner('tabla-contratos', `
    <table class="tabla">
      <thead><tr><th>Contrato</th><th>Tipo</th><th>Vigencia</th><th class="num">Canon</th><th class="num">Comisión</th><th>Estado</th><th>Documento</th></tr></thead>
      <tbody>${DATOS.contratos.filter(c => c.propiedad === codigo).map(c => `
        <tr>
          <td><span class="codigo">${c.id}</span></td>
          <td>${c.tipo.replaceAll('_', ' ').toLowerCase()}</td>
          <td>${c.inicio} <span class="gris">a</span> ${c.fin}</td>
          <td class="num">${c.canon ? dinero(c.canon) : '—'}</td>
          <td class="num">${c.comision} %</td>
          <td>${etiqueta(c.estado)}</td>
          <td><a class="btn tenue pequeno" href="#" data-simulado="Descarga de PDF protegida por rol (RNF-01)">Ver PDF</a></td>
        </tr>`).join('') || '<tr><td colspan="7" class="gris">Sin contratos registrados.</td></tr>'}
      </tbody>
    </table>`);

  poner('tabla-inventario', `
    <table class="tabla">
      <thead><tr><th>Bien</th><th>Categoría</th><th class="num">Cant.</th><th class="num">Precio unit.</th><th class="num">Subtotal</th><th>Estado</th></tr></thead>
      <tbody>${inv.map(i => `
        <tr>
          <td><span class="principal">${i.descripcion}</span><span class="secundario">${i.obs || 'Sin observaciones'}</span></td>
          <td>${i.categoria}</td>
          <td class="num">${i.cantidad}</td>
          <td class="num">${dinero(i.precio)}</td>
          <td class="num">${dinero(i.cantidad * i.precio)}</td>
          <td>${etiqueta(i.estado)}</td>
        </tr>`).join('') || '<tr><td colspan="6" class="gris">Sin inventario registrado.</td></tr>'}
      </tbody>
      <tfoot><tr><td colspan="4">Total valorizado</td><td class="num">${dinero(valorInventario(codigo))}</td><td></td></tr></tfoot>
    </table>`);

  poner('tabla-movimientos', `
    <table class="tabla">
      <thead><tr><th>Fecha</th><th>Tipo</th><th>Categoría</th><th>Detalle</th><th class="num">Monto</th><th>Comprobante</th></tr></thead>
      <tbody>${movs.map(m => `
        <tr>
          <td class="codigo">${m.fecha}</td>
          <td>${etiqueta(m.tipo)}</td>
          <td>${m.categoria.replaceAll('_', ' ').toLowerCase()}</td>
          <td>${m.descripcion}</td>
          <td class="num">${dinero(m.monto)}</td>
          <td>${m.comprobante ? '<span class="badge info sin">PDF</span>' : '<span class="gris">—</span>'}</td>
        </tr>`).join('') || '<tr><td colspan="6" class="gris">Sin movimientos en el período.</td></tr>'}
      </tbody>
    </table>`);

  document.querySelectorAll('[data-simulado]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      avisar(`<strong>Acción simulada</strong>${a.dataset.simulado}`, 'info');
    });
  });
}

function iniciarPestanas() {
  document.querySelectorAll('[data-pestana]').forEach(boton => {
    boton.addEventListener('click', () => {
      document.querySelectorAll('[data-pestana]').forEach(b => b.setAttribute('aria-selected', b === boton));
      document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== boton.dataset.pestana; });
    });
  });
}

/* ---------------- PANT-03 · Registrar contrato ---------------- */
function iniciarContrato() {
  const form = document.getElementById('form-contrato');
  if (!form) return;
  const archivo = document.getElementById('archivo-contrato');
  const salida = document.getElementById('archivo-salida');

  archivo && archivo.addEventListener('change', () => {
    const f = archivo.files[0];
    if (!f) { salida.textContent = 'Ningún archivo seleccionado'; return; }
    const mb = f.size / (1024 * 1024);
    const valido = f.type === 'application/pdf' && mb <= 10;
    salida.innerHTML = `<b>${f.name}</b> · ${mb.toFixed(2)} MB ` +
      (valido ? '<span class="badge ok">Válido</span>' : '<span class="badge peligro">Rechazado · 415/413</span>');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    ['fecha-inicio', 'fecha-fin', 'canon'].forEach(id => validarCampo(id));
    const inicio = document.getElementById('fecha-inicio').value;
    const fin = document.getElementById('fecha-fin').value;
    if (inicio && fin && fin < inicio) marcarInvalido('fecha-fin', 'La fecha de fin no puede ser anterior al inicio (chk_fechas_contrato).');

    const invalidos = form.querySelectorAll('.campo.invalido').length;
    if (invalidos) {
      avisar('<strong>400 · Datos inválidos</strong>Corrija los campos marcados antes de registrar el contrato.', 'peligro');
    } else {
      avisar('<strong>201 · Contrato registrado (simulado)</strong>Se guardaría el metadato, la ruta del PDF y el hash SHA-256. Las validaciones reales las aplica la API-05.', 'ok');
    }
  });

  ['fecha-inicio', 'fecha-fin', 'canon'].forEach(id => {
    const el = document.getElementById(id);
    el && el.addEventListener('input', () => validarCampo(id));
  });
}

function validarCampo(id) {
  const el = document.getElementById(id);
  if (!el) return true;
  const vacio = !el.value;
  const campo = el.closest('.campo');
  campo.classList.toggle('invalido', vacio);
  const error = campo.querySelector('.error');
  if (error) error.textContent = vacio ? 'Campo obligatorio.' : '';
  return !vacio;
}

function marcarInvalido(id, mensaje) {
  const el = document.getElementById(id);
  if (!el) return;
  const campo = el.closest('.campo');
  campo.classList.add('invalido');
  const error = campo.querySelector('.error');
  if (error) error.textContent = mensaje;
}

/* ---------------- PANT-04 · Inventario ---------------- */
function iniciarInventario() {
  const tabla = document.getElementById('tabla-inventario-editable');
  if (!tabla) return;
  const codigo = 'PROP-01';
  const filas = porPropiedad(DATOS.inventario, codigo);

  const render = () => {
    tabla.innerHTML = `
      <table class="tabla">
        <thead><tr><th>Bien</th><th>Categoría</th><th class="num">Cantidad</th><th class="num">Precio unitario</th><th class="num">Subtotal</th><th>Estado</th></tr></thead>
        <tbody>${filas.map(i => `
          <tr>
            <td><span class="principal">${i.descripcion}</span><span class="secundario">Registrado ${i.fecha}</span></td>
            <td>${i.categoria}</td>
            <td class="num"><input type="number" min="1" value="${i.cantidad}" data-cant="${i.id}" style="width:70px;text-align:right;padding:.25rem .35rem;border:1px solid var(--borde);border-radius:6px"></td>
            <td class="num"><input type="number" min="0" step="0.01" value="${i.precio}" data-precio="${i.id}" style="width:110px;text-align:right;padding:.25rem .35rem;border:1px solid var(--borde);border-radius:6px"></td>
            <td class="num" data-subtotal="${i.id}">${dinero(i.cantidad * i.precio)}</td>
            <td>${etiqueta(i.estado)}</td>
          </tr>`).join('')}
        </tbody>
        <tfoot><tr><td colspan="4">Total valorizado del inventario</td><td class="num" id="total-inventario">${dinero(valorInventario(codigo))}</td><td></td></tr></tfoot>
      </table>`;

    tabla.querySelectorAll('[data-cant],[data-precio]').forEach(input => {
      input.addEventListener('input', () => {
        const id = Number(input.dataset.cant || input.dataset.precio);
        const item = filas.find(i => i.id === id);
        const cant = tabla.querySelector(`[data-cant="${id}"]`).value;
        const precio = tabla.querySelector(`[data-precio="${id}"]`).value;
        item.cantidad = Math.max(1, Number(cant) || 1);
        item.precio = Math.max(0, Number(precio) || 0);
        tabla.querySelector(`[data-subtotal="${id}"]`).textContent = dinero(item.cantidad * item.precio);
        document.getElementById('total-inventario').textContent =
          dinero(filas.reduce((s, i) => s + i.cantidad * i.precio, 0));
      });
    });
  };
  render();

  document.getElementById('btn-acta')?.addEventListener('click', () => {
    avisar('<strong>Acta de entrega generada (simulada)</strong>' +
      'El PDF incluiría el inventario valorizado, las observaciones y el total de ' +
      dinero(filas.reduce((s, i) => s + i.cantidad * i.precio, 0)) + ' (RN-16).', 'ok');
  });

  const sincronizarTotales = () => {
    const total = filas.reduce((s, i) => s + i.cantidad * i.precio, 0);
    const kpi = document.getElementById('kpi-valor-inventario');
    const acta = document.getElementById('acta-valor');
    if (kpi) kpi.textContent = dinero(total);
    if (acta) acta.textContent = dinero(total);
  };
  sincronizarTotales();
  document.getElementById('tabla-inventario-editable')
    ?.addEventListener('input', sincronizarTotales);
}

/* ---------------- PANT-05 · Ingresos y egresos ---------------- */
function iniciarMovimientos() {
  const selector = document.getElementById('mov-propiedad');
  const form = document.getElementById('form-movimiento');
  if (!form) return;

  const categorias = {
    INGRESO: ['CANON_RENTA', 'RESERVA_TEMPORAL', 'OTRO'],
    EGRESO:  ['LUZ', 'AGUA', 'ALICUOTA', 'INTERNET', 'TELEFONO', 'MANTENIMIENTO', 'REPOSICION_INVENTARIO', 'OTRO']
  };

  const actualizarCategorias = (tipo) => {
    const select = document.getElementById('mov-categoria');
    select.innerHTML = categorias[tipo].map(c =>
      `<option value="${c}">${c.replaceAll('_', ' ').toLowerCase()}</option>`).join('');
  };

  document.querySelectorAll('[data-tipo-mov]').forEach(boton => {
    boton.addEventListener('click', () => {
      document.querySelectorAll('[data-tipo-mov]').forEach(b => b.classList.toggle('activo', b === boton));
      const tipo = boton.dataset.tipoMov;
      form.dataset.tipo = tipo;
      actualizarCategorias(tipo);
    });
  });
  actualizarCategorias('INGRESO');

  const pintarEstadoPeriodo = () => {
    const codigo = selector.value;
    const cierre = DATOS.cierres.find(c => c.propiedad === codigo && c.periodo === '2026-11');
    const cerrado = cierre?.estado === 'CERRADO';
    const aviso = document.getElementById('estado-periodo');
    aviso.className = 'aviso ' + (cerrado ? 'alerta' : 'info');
    aviso.innerHTML = cerrado
      ? `<span class="icono">!</span><div><strong>Período cerrado · RNF-03</strong>Noviembre 2026 está cerrado para ${codigo}. El trigger <code>trg_bloqueo_movimientos_cerrados</code> rechazaría cualquier alta, edición o borrado (API-09 → 409).</div>`
      : `<span class="icono">i</span><div><strong>Período abierto</strong>Noviembre 2026 admite movimientos para ${codigo}. El cierre aún no se ejecutó.</div>`;
    form.querySelectorAll('input,select,button[type=submit]').forEach(el => { el.disabled = cerrado; });
    document.getElementById('btn-guardar-mov').disabled = cerrado;
    pintarListaMovimientos(codigo);
    pintarResumen(codigo);
  };

  selector.addEventListener('change', pintarEstadoPeriodo);
  pintarEstadoPeriodo();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const monto = Number(document.getElementById('mov-monto').value || 0);
    if (!monto) { avisar('<strong>400 · Monto inválido</strong>El monto debe ser mayor que cero.', 'peligro'); return; }
    const prorrateo = Number(document.getElementById('mov-prorrateo').value || 100);
    avisar(`<strong>201 · Movimiento registrado (simulado)</strong>${form.dataset.tipo === 'EGRESO' ? 'Egreso' : 'Ingreso'} de ${dinero(monto)} · prorrateo ${prorrateo} %`, 'ok');
    e.target.reset();
    actualizarCategorias(form.dataset.tipo || 'INGRESO');
  });
}

function pintarListaMovimientos(codigo) {
  const cuerpo = document.getElementById('mov-lista');
  if (!cuerpo) return;
  const movs = porPropiedad(DATOS.movimientos, codigo).filter(m => m.fecha.startsWith('2026-11'));
  cuerpo.innerHTML = movs.map(m => `
    <tr>
      <td class="codigo">${m.fecha}</td>
      <td>${etiqueta(m.tipo)}</td>
      <td>${m.categoria.replaceAll('_', ' ').toLowerCase()}</td>
      <td>${m.descripcion}${m.prorrateo < 100 ? ` <span class="badge neutro">prorrateo ${m.prorrateo} %</span>` : ''}</td>
      <td class="num">${dinero(m.monto)}</td>
    </tr>`).join('') || '<tr><td colspan="5" class="gris">Sin movimientos registrados en el período.</td></tr>';
}

function pintarResumen(codigo) {
  const t = totales(codigo);
  const poner = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = dinero(v); };
  poner('mov-ingresos', t.ingresos);
  poner('mov-egresos', t.egresos);
  poner('mov-comision', t.comision);
  poner('mov-utilidad', t.utilidad);
}

/* ---------------- PANT-06 · Cierre y reportes ---------------- */
function iniciarCierre() {
  const selector = document.getElementById('cierre-propiedad');
  if (!selector) return;
  selector.innerHTML = DATOS.propiedades
    .filter(p => DATOS.cierres.some(c => c.propiedad === p.codigo))
    .map(p => `<option value="${p.codigo}">${p.codigo} · ${p.nombre}</option>`).join('');

  const pintar = () => {
    const codigo = selector.value;
    const cierre = DATOS.cierres.find(c => c.propiedad === codigo && c.periodo === '2026-11');
    const t = totales(codigo);
    const p = DATOS.propiedades.find(x => x.codigo === codigo);
    const poner = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    poner('cierre-ingresos', dinero(t.ingresos));
    poner('cierre-egresos', dinero(t.egresos));
    poner('cierre-base', dinero(t.base));
    poner('cierre-porcentaje', p.comision + ' %');
    poner('cierre-comision', dinero(t.comision));
    poner('cierre-utilidad', dinero(t.utilidad));
    const maximo = Math.max(t.ingresos, 1);
    const ancho = v => Math.max(2, Math.round((v / maximo) * 100)) + '%';
    const ponerAncho = (id, texto, valor) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = texto;
      const pista = el.previousElementSibling?.querySelector('span');
      if (pista) pista.style.width = ancho(valor);
    };
    ponerAncho('barra-ingresos', dinero(t.ingresos), t.ingresos);
    ponerAncho('barra-egresos', dinero(t.egresos), t.egresos);
    ponerAncho('barra-comision', dinero(t.comision), t.comision);
    ponerAncho('barra-utilidad', dinero(t.utilidad), t.utilidad);
    const estado = document.getElementById('cierre-estado');
    estado.innerHTML = etiqueta(cierre.estado);
    const boton = document.getElementById('btn-cerrar-mes');
    boton.disabled = cierre.estado === 'CERRADO';
    boton.textContent = cierre.estado === 'CERRADO' ? 'Período ya cerrado' : 'Ejecutar cierre mensual';
    document.getElementById('cierre-aviso').innerHTML = cierre.estado === 'CERRADO'
      ? '<div class="aviso peligro"><span class="icono">!</span><div><strong>Operación denegada (409)</strong>El período noviembre 2026 ya está cerrado. PostgreSQL rechazaría el intento mediante <code>fn_bloquear_periodo_cerrado()</code>.</div></div>'
      : '<div class="aviso info"><span class="icono">i</span><div><strong>Cierre pendiente</strong>Al confirmar se calcularía la comisión y la utilidad neta en una sola transacción (API-10).</div></div>';
    document.querySelectorAll('[data-export]').forEach(b => b.classList.remove('oculto'));
  };

  selector.addEventListener('change', pintar);
  pintar();

  const dialogo = document.getElementById('dialogo-cierre');
  document.getElementById('btn-cerrar-mes').addEventListener('click', () => {
    dialogo.hidden = false;
  });
  document.getElementById('cancelar-cierre').addEventListener('click', () => { dialogo.hidden = true; });
  document.getElementById('confirmar-cierre').addEventListener('click', () => {
    const codigo = selector.value;
    const cierre = DATOS.cierres.find(c => c.propiedad === codigo && c.periodo === '2026-11');
    cierre.estado = 'CERRADO';
    dialogo.hidden = true;
    pintar();
    avisar('<strong>201 · Cierre ejecutado (simulado)</strong>Se registró el cierre, la comisión y la utilidad neta. Desde este momento el período queda bloqueado para escrituras.', 'ok');
  });

  document.querySelectorAll('[data-export]').forEach(boton => {
    boton.addEventListener('click', () => {
      avisar(`<strong>Exportación simulada · ${boton.dataset.export.toUpperCase()}</strong>El backend generaría el reporte y lo devolvería en menos de 3 s (RNF-06).`, 'info');
    });
  });
}

/* ---------------- acciones generales ---------------- */
function conectarAccionesGenerales() {
  document.querySelectorAll('[data-accion="prototipo"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      avisar('<strong>Borrador de interfaz</strong>Esta pantalla es estática: muestra la estructura y validaciones previstas, sin conexión al backend.', 'info');
    });
  });

  document.querySelectorAll('[data-rol]').forEach(sel => {
    sel.addEventListener('change', () => {
      const etiquetaRol = document.querySelector('.rol .nombre-rol');
      if (etiquetaRol) etiquetaRol.textContent = sel.options[sel.selectedIndex].text;
    });
  });

  document.querySelectorAll('[data-periodo]').forEach(sel => {
    sel.addEventListener('change', () => avisar('<strong>Período cambiado</strong>Los datos del prototipo están fijados a noviembre 2026.', 'info'));
  });
}
