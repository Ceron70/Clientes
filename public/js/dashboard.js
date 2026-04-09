document.addEventListener('DOMContentLoaded', function() {
    cargarEstadisticas();
});

async function cargarEstadisticas() {
    try {
        const response = await fetch('/api/clientes/estadisticas/resumen');
        const data = await response.json();

        if (data.success) {
            const stats = data.data;
            mostrarTarjetas(stats);
            mostrarGraficos(stats);
            mostrarTablas(stats);
        } else {
            alert('Error al cargar estadísticas: ' + data.message);
        }
    } catch (error) {
        alert('Error al cargar estadísticas: ' + error.message);
    }
}

function mostrarTarjetas(stats) {
    document.getElementById('totalClientes').textContent = stats.total;
    document.getElementById('totalCiudades').textContent = stats.porCiudad.length;
    document.getElementById('totalComunas').textContent = stats.porComuna.length;
}

function mostrarGraficos(stats) {
    // Gráfico de ciudades
    const ciudadesContainer = document.getElementById('graficoCiudades');
    ciudadesContainer.innerHTML = crearGraficoBarras(stats.porCiudad, stats.total);

    // Gráfico de comunas
    const comunasContainer = document.getElementById('graficoComunas');
    comunasContainer.innerHTML = crearGraficoBarras(stats.porComuna, stats.total);
}

function crearGraficoBarras(datos, total) {
    if (datos.length === 0) return '<p class="sin-datos">No hay datos disponibles</p>';

    const maxValor = Math.max(...datos.map(d => d.cantidad));

    return datos.slice(0, 10).map(dato => {
        const porcentaje = ((dato.cantidad / total) * 100).toFixed(1);
        const ancho = (dato.cantidad / maxValor) * 100;
        return `
            <div class="barra-container">
                <div class="barra-label" title="${dato.ciudad || dato.comuna}">${dato.ciudad || dato.comuna}</div>
                <div class="barra" style="width: ${ancho}%" title="${dato.cantidad} clientes">
                    ${dato.cantidad}
                </div>
            </div>
        `;
    }).join('');
}

function mostrarTablas(stats) {
    // Tabla de ciudades
    const tablaCiudades = document.getElementById('tablaCiudades');
    tablaCiudades.innerHTML = stats.porCiudad.map(ciudad => {
        const porcentaje = ((ciudad.cantidad / stats.total) * 100).toFixed(1);
        const clasePorcentaje = obtenerClasePorcentaje(porcentaje);
        return `
            <tr>
                <td>${ciudad.ciudad}</td>
                <td>${ciudad.cantidad}</td>
                <td><span class="porcentaje-badge ${clasePorcentaje}">${porcentaje}%</span></td>
            </tr>
        `;
    }).join('');

    // Tabla de comunas
    const tablaComunas = document.getElementById('tablaComunas');
    tablaComunas.innerHTML = stats.porComuna.map(comuna => {
        const porcentaje = ((comuna.cantidad / stats.total) * 100).toFixed(1);
        const clasePorcentaje = obtenerClasePorcentaje(porcentaje);
        return `
            <tr>
                <td>${comuna.comuna}</td>
                <td>${comuna.cantidad}</td>
                <td><span class="porcentaje-badge ${clasePorcentaje}">${porcentaje}%</span></td>
            </tr>
        `;
    }).join('');

    // Tabla de recientes
    const tablaRecientes = document.getElementById('tablaRecientes');
    if (stats.recientes.length > 0) {
        tablaRecientes.innerHTML = stats.recientes.map(cliente => `
            <tr>
                <td>${cliente.rut}</td>
                <td>${cliente.nombre}</td>
                <td>${cliente.ciudad}</td>
                <td>${cliente.comuna}</td>
                <td>${formatearFecha(cliente.fecha_registro)}</td>
            </tr>
        `).join('');
    } else {
        tablaRecientes.innerHTML = '<tr><td colspan="5" class="sin-datos">No hay registros recientes</td></tr>';
    }
}

function obtenerClasePorcentaje(porcentaje) {
    if (porcentaje >= 20) return 'alto';
    if (porcentaje >= 10) return 'medio';
    return 'bajo';
}

function formatearFecha(fecha) {
    const nuevaFecha = new Date(fecha);
    return nuevaFecha.toLocaleDateString('es-CL') + ' ' + nuevaFecha.toLocaleTimeString('es-CL', {hour: '2-digit', minute:'2-digit'});
}
