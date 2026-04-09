const express = require('express');
const router = express.Router();
const {
    guardarCliente,
    obtenerTodosLosClientes,
    buscarClientePorRut,
    eliminarCliente,
    actualizarCliente,
    obtenerEstadisticas
} = require('../database');

/**
 * POST /api/clientes
 * Guarda un nuevo cliente
 */
router.post('/', async (req, res) => {
    try {
        const cliente = req.body;
        const nuevoCliente = await guardarCliente(cliente);
        res.status(201).json({
            success: true,
            message: 'Cliente guardado exitosamente',
            data: nuevoCliente
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * GET /api/clientes
 * Obtiene todos los clientes
 */
router.get('/', async (req, res) => {
    try {
        const clientes = await obtenerTodosLosClientes();
        res.json({
            success: true,
            data: clientes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * GET /api/clientes/:rut
 * Busca un cliente por RUT
 */
router.get('/:rut', async (req, res) => {
    try {
        const cliente = await buscarClientePorRut(req.params.rut);
        if (cliente) {
            res.json({
                success: true,
                data: cliente
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * DELETE /api/clientes/:id
 * Elimina un cliente por ID
 */
router.delete('/:id', async (req, res) => {
    try {
        const resultado = await eliminarCliente(parseInt(req.params.id));
        if (resultado.eliminados > 0) {
            res.json({
                success: true,
                message: 'Cliente eliminado exitosamente'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * PUT /api/clientes/:id
 * Actualiza un cliente por ID
 */
router.put('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const datos = req.body;
        const clienteActualizado = await actualizarCliente(id, datos);
        res.json({
            success: true,
            message: 'Cliente actualizado exitosamente',
            data: clienteActualizado
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * GET /api/estadisticas
 * Obtiene estadísticas de clientes
 */
router.get('/estadisticas/resumen', async (req, res) => {
    try {
        const estadisticas = await obtenerEstadisticas();
        res.json({
            success: true,
            data: estadisticas
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
