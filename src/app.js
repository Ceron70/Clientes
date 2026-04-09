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

app.listen(PORT, '0.0.0.0', () => {
    console.log('==========================================');
    console.log(`  Servidor iniciado correctamente`);
    console.log(`  Puerto: ${PORT}`);
    console.log('==========================================');
}).on('error', (err) => {
    console.error('Error al iniciar el servidor:', err);
    if (err.code === 'EADDRINUSE') {
        console.error(`El puerto ${PORT} ya está en uso`);
    }
    process.exit(1);
});
