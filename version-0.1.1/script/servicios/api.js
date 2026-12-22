(function () {
    'use strict';

    const BASE = String(window.APP_BASE_URL || '').replace(/\/+$/, '');

    function construirUrl(ruta, parametros = {}) {
        const url = new URL(`${BASE}${ruta}`, window.location.origin);

        Object.entries(parametros || {}).forEach(([clave, valor]) => {
            if (valor !== undefined && valor !== null && valor !== '') {
                if (typeof valor === 'object') {
                    url.searchParams.set(clave, JSON.stringify(valor));
                } else {
                    url.searchParams.set(clave, String(valor));
                }
            }
        });

        return url.toString();
    }

    function encabezados(extra = {}) {
        const resultado = {
            Accept: 'application/json',
            ...extra
        };

        const csrf = window.Sesion?.obtenerTokenCsrf?.();

        if (csrf) {
            resultado['X-CSRF-Token'] = csrf;
        }

        return resultado;
    }

    async function procesarRespuesta(respuesta) {
        let resultado;

        try {
            resultado = await respuesta.json();
        } catch {
            throw new Error('El servidor devolvió una respuesta no válida.');
        }

        if (!respuesta.ok || resultado?.success === false || resultado?.exito === false) {
            throw new Error(
                resultado?.message ||
                resultado?.mensaje ||
                resultado?.error ||
                `Error de comunicación (${respuesta.status}).`
            );
        }

        if (resultado && Object.prototype.hasOwnProperty.call(resultado, 'data')) {
            return resultado.data;
        }

        if (resultado && Object.prototype.hasOwnProperty.call(resultado, 'datos')) {
            return resultado.datos;
        }

        return resultado;
    }

    async function solicitar(url, opciones = {}) {
        const respuesta = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            ...opciones
        });

        return procesarRespuesta(respuesta);
    }

    async function obtener(ruta, parametros = {}) {
        return solicitar(construirUrl(ruta, parametros), {
            method: 'GET',
            headers: encabezados()
        });
    }

    async function enviar(ruta, metodo, datos) {
        const esFormulario = datos instanceof FormData;

        const opciones = {
            method: metodo,
            headers: encabezados(
                esFormulario ? {} : { 'Content-Type': 'application/json' }
            )
        };

        if (datos !== undefined && datos !== null) {
            opciones.body = esFormulario ? datos : JSON.stringify(datos);
        }

        return solicitar(construirUrl(ruta), opciones);
    }

    async function crear(ruta, datos) {
        return enviar(ruta, 'POST', datos);
    }

    async function actualizar(ruta, datos) {
        return enviar(ruta, 'PUT', datos);
    }

    async function eliminar(ruta, datos) {
        return enviar(ruta, 'DELETE', datos);
    }

    window.API = Object.freeze({
        obtener,
        crear,
        actualizar,
        eliminar
    });
})();