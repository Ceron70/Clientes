// Script para cargar y mostrar la lista de clientes
let allClientes = [];
let filteredClientes = [];
let modalEditar = null;
let ordenActual = {
    campo: null,
    ascendente: true
};
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', function() {
    cargarClientes();
    const modalElement = document.getElementById('modalEditar');
    if (modalElement) {
        modalEditar = new bootstrap.Modal(modalElement);
    }
});

async function cargarClientes() {
    const resultado = document.getElementById('resultado');

    try {
        const response = await fetch('/api/clientes');
        const data = await response.json();

        if (data.success && data.data.length > 0) {
            allClientes = data.data;
            filteredClientes = [...allClientes];
            renderizarClientes(filteredClientes);
            resultado.classList.add('d-none');
        } else {
            allClientes = [];
            filteredClientes = [];
            renderizarClientes([]);
            resultado.textContent = 'No hay clientes registrados';
            resultado.classList.remove('d-none');
        }
    } catch (error) {
        renderizarClientes([]);
        resultado.textContent = 'Error al cargar los datos: ' + error.message;
        resultado.classList.remove('d-none');
    }
}

function renderizarClientes(clientes) {
    const totalPages = Math.ceil(clientes.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageClientes = clientes.slice(start, end);

    const tablaBody = document.querySelector('#tablaClientes tbody');
    tablaBody.innerHTML = '';

    pageClientes.forEach((cliente, index) => {
        const fila = `
            <tr>
                <td>${start + index + 1}</td>
                <td>${cliente.rut}</td>
                <td>${cliente.nombre}</td>
                <td>${cliente.ciudad}</td>
                <td>${cliente.comuna}</td>
                <td>${cliente.fono}</td>
                <td>${formatearFecha(cliente.fecha_registro)}</td>
                <td>
                    <div class="acciones-tabla">
                        <button class="btn-small btn-edit" onclick="abrirModalEditar(${cliente.id})">Editar</button>
                        <button class="btn-small btn-delete" onclick="eliminarCliente(${cliente.id}, '${cliente.rut}')">Eliminar</button>
                    </div>
                </td>
            </tr>
        `;
        tablaBody.innerHTML += fila;
    });

    actualizarPaginacion();
}

function ordenarClientes(campo) {
    if (!filteredClientes || filteredClientes.length === 0) {
        return;
    }

    if (ordenActual.campo === campo) {
        ordenActual.ascendente = !ordenActual.ascendente;
    } else {
        ordenActual.campo = campo;
        ordenActual.ascendente = true;
    }

    filteredClientes.sort((a, b) => {
        const valorA = String(a[campo] || '').toLowerCase();
        const valorB = String(b[campo] || '').toLowerCase();

        if (valorA < valorB) return ordenActual.ascendente ? -1 : 1;
        if (valorA > valorB) return ordenActual.ascendente ? 1 : -1;
        return 0;
    });

    currentPage = 1;
    renderizarClientes(filteredClientes);
}

function mostrarTodo() {
    // Limpiar campos de búsqueda y fechas
    document.getElementById('busquedaClientes').value = '';
    document.getElementById('fechaDesde').value = '';
    document.getElementById('fechaHasta').value = '';

    // Resetear filtros y orden
    filteredClientes = [...allClientes];
    ordenActual.campo = null;
    ordenActual.ascendente = true;
    currentPage = 1;

    renderizarClientes(filteredClientes);
}

function filtrarClientes() {
    const termino = document.getElementById('busquedaClientes').value.toLowerCase().trim();
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    
    filteredClientes = allClientes.filter(cliente => {
        const matchesTerm = !termino || (
            cliente.nombre.toLowerCase().includes(termino) ||
            cliente.rut.toLowerCase().includes(termino) ||
            cliente.ciudad.toLowerCase().includes(termino) ||
            cliente.comuna.toLowerCase().includes(termino)
        );

        const fechaCliente = new Date(cliente.fecha_registro);
        const matchesFecha = (!fechaDesde || fechaCliente >= new Date(fechaDesde)) &&
                             (!fechaHasta || fechaCliente <= new Date(fechaHasta + 'T23:59:59'));

        return matchesTerm && matchesFecha;
    });

    // Aplicar orden actual si existe
    if (ordenActual.campo) {
        filteredClientes.sort((a, b) => {
            const valorA = String(a[ordenActual.campo] || '').toLowerCase();
            const valorB = String(b[ordenActual.campo] || '').toLowerCase();

            if (valorA < valorB) return ordenActual.ascendente ? -1 : 1;
            if (valorA > valorB) return ordenActual.ascendente ? 1 : -1;
            return 0;
        });
    }

    currentPage = 1;
    renderizarClientes(filteredClientes);
}

function actualizarPaginacion() {
    const totalPages = Math.ceil(filteredClientes.length / itemsPerPage);
    const pagDiv = document.getElementById('paginacion');

    if (totalPages <= 1) {
        pagDiv.innerHTML = '';
        return;
    }

    pagDiv.innerHTML = `
        <nav>
            <ul class="pagination">
                <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="cambiarPagina(${currentPage - 1})">Anterior</a>
                </li>
                <li class="page-item">
                    <span class="page-link">Página ${currentPage} de ${totalPages}</span>
                </li>
                <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="cambiarPagina(${currentPage + 1})">Siguiente</a>
                </li>
            </ul>
        </nav>
    `;
}

function cambiarPagina(page) {
    const totalPages = Math.ceil(filteredClientes.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderizarClientes(filteredClientes);
}

function formatearFecha(fecha) {
    const nuevaFecha = new Date(fecha);
    return nuevaFecha.toLocaleDateString('es-CL') + ' ' + nuevaFecha.toLocaleTimeString('es-CL', {hour: '2-digit', minute:'2-digit'});
}

/**
 * Exporta la lista de clientes a archivo CSV (compatible con Excel)
 */
async function exportarCSV() {
    try {
        const response = await fetch('/api/clientes');
        const data = await response.json();

        if (!data.success || data.data.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Crear contenido CSV con BOM para Excel (soporte ñ, tildes)
        const BOM = '\uFEFF';
        const cabeceras = ['ID', 'RUT', 'Nombre', 'Ciudad', 'Comuna', 'Fono', 'Fecha Registro'];
        const filas = data.data.map(cliente => [
            cliente.id,
            cliente.rut,
            cliente.nombre,
            cliente.ciudad,
            cliente.comuna,
            cliente.fono,
            cliente.fecha_registro
        ]);

        let csvContent = BOM + cabeceras.join(';') + '\n';
        filas.forEach(fila => {
            csvContent += fila.map(celda => `"${celda}"`).join(';') + '\n';
        });

        // Crear y descargar archivo
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        const fecha = new Date().toISOString().slice(0, 10);
        link.setAttribute('href', url);
        link.setAttribute('download', `clientes_${fecha}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        console.log('CSV exportado exitosamente');
    } catch (error) {
        console.error('Error al exportar:', error);
        alert('Error al exportar: ' + error.message);
    }
}

/**
 * Abre el modal para editar un cliente
 */
function abrirModalEditar(id) {
    const cliente = allClientes.find(c => c.id === id);
    if (!cliente) return;

    ocultarMensajeModal();
    document.getElementById('editarId').value = cliente.id;
    document.getElementById('editarRut').value = cliente.rut;
    document.getElementById('editarNombre').value = cliente.nombre;
    document.getElementById('editarCiudad').value = cliente.ciudad;
    document.getElementById('editarComuna').value = cliente.comuna;
    document.getElementById('editarFono').value = cliente.fono;

    if (modalEditar) {
        modalEditar.show();
    }
}

/**
 * Cierra el modal de edición
 */
function cerrarModal() {
    if (modalEditar) {
        modalEditar.hide();
    }
    const form = document.getElementById('formEditar');
    if (form) {
        form.reset();
        form.classList.remove('was-validated');
    }
    ocultarMensajeModal();
}

function mostrarMensajeModal(tipo, mensaje) {
    const mensajeModal = document.getElementById('editorMessage');
    if (!mensajeModal) return;
    mensajeModal.className = `alert alert-${tipo} mt-3`;
    mensajeModal.textContent = mensaje;
    mensajeModal.classList.remove('d-none');
}

function ocultarMensajeModal() {
    const mensajeModal = document.getElementById('editorMessage');
    if (!mensajeModal) return;
    mensajeModal.classList.add('d-none');
    mensajeModal.textContent = '';
}

/**
 * Maneja el envío del formulario de edición
 */
document.getElementById('formEditar').addEventListener('submit', async function(e) {
    e.preventDefault();

    const form = document.getElementById('formEditar');
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }

    const guardarBtn = document.getElementById('guardarCambiosBtn');
    const spinner = document.getElementById('guardarCambiosSpinner');
    if (guardarBtn) guardarBtn.disabled = true;
    if (spinner) spinner.classList.remove('d-none');

    const id = parseInt(document.getElementById('editarId').value);
    const datos = {
        rut: document.getElementById('editarRut').value,
        nombre: document.getElementById('editarNombre').value,
        ciudad: document.getElementById('editarCiudad').value,
        comuna: document.getElementById('editarComuna').value,
        fono: document.getElementById('editarFono').value
    };

    try {
        const response = await fetch(`/api/clientes/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (result.success) {
            mostrarMensajeModal('success', 'Cliente actualizado exitosamente');
            cargarClientes();
            setTimeout(() => {
                cerrarModal();
            }, 900);
        } else {
            mostrarMensajeModal('danger', 'Error: ' + result.message);
        }
    } catch (error) {
        mostrarMensajeModal('danger', 'Error al actualizar: ' + error.message);
    } finally {
        if (guardarBtn) guardarBtn.disabled = false;
        if (spinner) spinner.classList.add('d-none');
    }
});

/**
 * Elimina un cliente con confirmación
 */
async function eliminarCliente(id, rut) {
    if (!confirm(`¿Estás seguro de eliminar al cliente con RUT ${rut}?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/clientes/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            alert('Cliente eliminado exitosamente');
            cargarClientes();
        } else {
            alert('Error: ' + result.message);
        }
    } catch (error) {
        alert('Error al eliminar: ' + error.message);
    }
}
