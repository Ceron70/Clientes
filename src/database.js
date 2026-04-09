const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Ruta de la base de datos en la carpeta data
const dbPath = path.join(__dirname, '..', 'data', 'bclientes.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err);
    } else {
        console.log('Conectado a la base de datos bclientes');
        crearTabla();
    }
});

/**
 * Crea la tabla de clientes si no existe
 */
function crearTabla() {
    db.run(`
        CREATE TABLE IF NOT EXISTS clientes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            rut TEXT UNIQUE NOT NULL,
            nombre TEXT NOT NULL,
            ciudad TEXT NOT NULL,
            comuna TEXT NOT NULL,
            fono TEXT NOT NULL,
            fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creando la tabla:', err);
        } else {
            console.log('Tabla clientes creada exitosamente');
        }
    });
}

/**
 * Guarda un nuevo cliente en la base de datos
 * @param {Object} cliente - Datos del cliente
 * @returns {Promise} - Cliente guardado con ID
 */
function guardarCliente(cliente) {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO clientes (rut, nombre, ciudad, comuna, fono)
            VALUES (?, ?, ?, ?, ?)
        `;
        const params = [
            cliente.rut,
            cliente.nombre,
            cliente.ciudad,
            cliente.comuna,
            cliente.fono
        ];

        db.run(sql, params, function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    reject(new Error('El RUT ya está registrado'));
                } else {
                    reject(err);
                }
            } else {
                resolve({ id: this.lastID, ...cliente });
            }
        });
    });
}

/**
 * Obtiene todos los clientes de la base de datos
 * @returns {Promise} - Array de clientes
 */
function obtenerTodosLosClientes() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM clientes ORDER BY fecha_registro DESC', (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

/**
 * Busca un cliente por su RUT
 * @param {string} rut - RUT del cliente
 * @returns {Promise} - Cliente encontrado o null
 */
function buscarClientePorRut(rut) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM clientes WHERE rut = ?', [rut], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

/**
 * Elimina un cliente por su ID
 * @param {number} id - ID del cliente
 * @returns {Promise} - Resultado de la eliminación
 */
function eliminarCliente(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM clientes WHERE id = ?', [id], function(err) {
            if (err) {
                reject(err);
            } else {
                resolve({ eliminados: this.changes });
            }
        });
    });
}

/**
 * Actualiza los datos de un cliente
 * @param {number} id - ID del cliente
 * @param {Object} datos - Nuevos datos del cliente
 * @returns {Promise} - Cliente actualizado
 */
function actualizarCliente(id, datos) {
    return new Promise((resolve, reject) => {
        const sql = `
            UPDATE clientes
            SET rut = ?, nombre = ?, ciudad = ?, comuna = ?, fono = ?
            WHERE id = ?
        `;
        const params = [
            datos.rut,
            datos.nombre,
            datos.ciudad,
            datos.comuna,
            datos.fono,
            id
        ];

        db.run(sql, params, function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    reject(new Error('El RUT ya está registrado en otro cliente'));
                } else {
                    reject(err);
                }
            } else {
                if (this.changes === 0) {
                    reject(new Error('Cliente no encontrado'));
                } else {
                    resolve({ id, ...datos });
                }
            }
        });
    });
}

/**
 * Obtiene estadísticas de clientes
 * @returns {Promise} - Estadísticas agrupadas
 */
function obtenerEstadisticas() {
    return new Promise((resolve, reject) => {
        // Total de clientes
        db.get('SELECT COUNT(*) as total FROM clientes', (err, totalRow) => {
            if (err) return reject(err);

            // Clientes por ciudad
            db.all('SELECT ciudad, COUNT(*) as cantidad FROM clientes GROUP BY ciudad ORDER BY cantidad DESC', (err, ciudades) => {
                if (err) return reject(err);

                // Clientes por comuna
                db.all('SELECT comuna, COUNT(*) as cantidad FROM clientes GROUP BY comuna ORDER BY cantidad DESC', (err, comunas) => {
                    if (err) return reject(err);

                    // Últimos registros
                    db.all('SELECT * FROM clientes ORDER BY fecha_registro DESC LIMIT 5', (err, recientes) => {
                        if (err) return reject(err);

                        resolve({
                            total: totalRow.total,
                            porCiudad: ciudades,
                            porComuna: comunas,
                            recientes: recientes
                        });
                    });
                });
            });
        });
    });
}

module.exports = {
    db,
    guardarCliente,
    obtenerTodosLosClientes,
    buscarClientePorRut,
    eliminarCliente,
    actualizarCliente,
    obtenerEstadisticas
};
