const express = require('express');
const cors = require('cors');
const path = require('path');
const clientesRouter = require('./routes/clientes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos desde la carpeta public
app.use(express.static(path.join(__dirname, '..', 'public')));

// Rutas de la API
app.use('/api/clientes', clientesRouter);

// Ruta para la página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Ruta para la página de clientes
app.get('/clientes', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'clientes.html'));
});

// Ruta para el dashboard
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'dashboard.html'));
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// Manejo global de errores
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
    });
});

app.listen(PORT, () => {
    console.log('==========================================');
    console.log(`  Servidor corriendo en:`);
    console.log(`  http://localhost:${PORT}`);
    console.log(`  `);
    console.log(`  Formulario:  http://localhost:${PORT}/`);
    console.log(`  Clientes:    http://localhost:${PORT}/clientes`);
    console.log(`  Dashboard:   http://localhost:${PORT}/dashboard`);
    console.log(`  API:         http://localhost:${PORT}/api/clientes`);
    console.log('==========================================');
    console.log(`Base de datos: data/bclientes.db`);
}).on('error', (err) => {
    console.error('Error al iniciar el servidor:', err);
    if (err.code === 'EADDRINUSE') {
        console.error(`El puerto ${PORT} ya está en uso`);
    }
    process.exit(1);
});
