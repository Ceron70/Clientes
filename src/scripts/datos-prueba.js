const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Ruta de la base de datos
const dbPath = path.join(__dirname, '..', '..', 'data', 'bclientes.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err);
        return;
    }
    console.log('Conectado a bclientes.db');
    insertarDatos();
});

const ciudadesComunas = [
    { ciudad: 'Santiago', comuna: 'Providencia' },
    { ciudad: 'Santiago', comuna: 'Las Condes' },
    { ciudad: 'Santiago', comuna: 'La Florida' },
    { ciudad: 'Valparaíso', comuna: 'Viña del Mar' },
    { ciudad: 'Valparaíso', comuna: 'Quilpué' },
    { ciudad: 'Concepción', comuna: 'Talcahuano' },
    { ciudad: 'Concepción', comuna: 'San Pedro de la Paz' },
    { ciudad: 'La Serena', comuna: 'Coquimbo' },
    { ciudad: 'Temuco', comuna: 'Padre Las Casas' },
    { ciudad: 'Rancagua', comuna: 'Machalí' },
    { ciudad: 'Talca', comuna: 'Maule' },
    { ciudad: 'Iquique', comuna: 'Alto Hospicio' },
    { ciudad: 'Antofagasta', comuna: 'Mejillones' },
    { ciudad: 'Puerto Montt', comuna: 'Puerto Varas' },
    { ciudad: 'Osorno', comuna: 'San Juan de la Costa' },
    { ciudad: 'Coyhaique', comuna: 'Aysén' },
    { ciudad: 'Punta Arenas', comuna: 'Laguna Blanca' },
    { ciudad: 'Calama', comuna: 'San Pedro de Atacama' },
    { ciudad: 'Copiapó', comuna: 'Tierra Amarilla' },
    { ciudad: 'Arica', comuna: 'Camarones' },
    { ciudad: 'Curicó', comuna: 'Teno' },
    { ciudad: 'Los Ángeles', comuna: 'Cabrero' },
    { ciudad: 'Linares', comuna: 'San Javier' },
    { ciudad: 'Ovalle', comuna: 'Monte Patria' }
];

const nombres = [
    'Juan Pérez', 'María López', 'Carlos Rodríguez', 'Ana Martínez', 'Pedro González',
    'Carmen Silva', 'Luis Fernández', 'Patricia Muñoz', 'Jorge Vargas', 'Sandra Ortiz',
    'Ricardo Campos', 'Mónica Rivera', 'Fernando Torres', 'Gabriela Núñez', 'Andrés Castillo',
    'Valentina Aguilar', 'Sebastián Mendoza', 'Isidora Ramos', 'Matías Parra', 'Emilia Guerrero',
    'Francisco Soto', 'Catalina Rojas', 'Diego Herrera', 'Marcela Bravo', 'Alejandro Fuentes',
    'Lorena Salazar', 'Nicolás Cárdenas', 'Constanza Jiménez', 'Pablo Suárez', 'Anaís Vergara'
];

const apellidos = ['González', 'Sánchez', 'Díaz', 'Torres', 'Rojas', 'Morales', 'Castro', 'Herrera', 'Pinto', 'Fuentes', 'Jara', 'Soto', 'Lara', 'Vega', 'Moya', 'Ponce', 'Cruz', 'Guzmán', 'León', 'Henríquez', 'Guerra', 'Ríos', 'Miranda', 'Bravo', 'Olivares'];

const telefones = [
    '+56 9 1234 5678', '+56 9 2345 6789', '+56 9 3456 7890', '+56 9 4567 8901',
    '+56 9 5678 9012', '+56 9 6789 0123', '+56 9 7890 1234', '+56 9 8901 2345',
    '+56 9 9012 3456', '+56 9 1122 3344', '+56 9 2233 4455', '+56 9 3344 5566',
    '+56 9 4455 6677', '+56 9 5566 7788', '+56 9 6677 8899', '+56 9 7788 9900',
    '+56 9 8899 0011', '+56 9 9900 1122', '+56 9 1010 2020', '+56 9 2020 3030',
    '+56 9 3030 4040', '+56 9 4040 5050', '+56 9 5050 6060', '+56 9 6060 7070'
];

const ruts = [
    '12.345.678-9', '11.222.333-4', '9.876.543-2', '15.678.901-K', '7.654.321-0',
    '13.456.789-1', '10.987.654-3', '8.765.432-1', '14.567.890-2', '6.543.210-9',
    '16.789.012-3', '5.432.109-8', '17.890.123-4', '4.321.098-7', '18.901.234-5',
    '3.210.987-6', '19.012.345-6', '2.109.876-5', '20.123.456-7', '1.098.765-4',
    '21.234.567-8', '22.345.678-9', '23.456.789-K', '24.567.890-1', '25.678.901-2',
    '26.789.012-3', '27.890.123-4', '28.901.234-5', '29.012.345-6', '30.123.456-7',
    '31.234.567-8', '32.345.678-9', '33.456.789-K', '34.567.890-1', '35.678.901-2',
    '36.789.012-3', '37.890.123-4', '38.901.234-5', '39.012.345-6', '40.123.456-7'
];

const clientesPrueba = generarClientesPrueba();

function generarClientesPrueba() {
    const clientes = [];

    // Clientes existentes con fecha actual
    for (let i = 0; i < nombres.length && i < ruts.length; i++) {
        const nombreCompleto = `${nombres[i]} ${apellidos[i % apellidos.length]}`;
        const ubicacion = ciudadesComunas[i % ciudadesComunas.length];

        clientes.push({
            rut: ruts[i],
            nombre: nombreCompleto,
            ciudad: ubicacion.ciudad,
            comuna: ubicacion.comuna,
            fono: telefones[i % telefones.length],
            fecha_registro: null // Usará DEFAULT CURRENT_TIMESTAMP
        });
    }

    // Agregar 20 clientes más con fechas específicas
    const fechasEspecificas = [
        '2026-02-07', // 5 clientes
        '2026-02-07',
        '2026-02-07',
        '2026-02-07',
        '2026-02-07',
        '2026-03-22', // 5 clientes
        '2026-03-22',
        '2026-03-22',
        '2026-03-22',
        '2026-03-22',
        '2026-05-13', // 5 clientes
        '2026-05-13',
        '2026-05-13',
        '2026-05-13',
        '2026-05-13',
        '2026-06-15', // 5 clientes
        '2026-06-15',
        '2026-06-15',
        '2026-06-15',
        '2026-06-15'
    ];

    for (let i = 0; i < 20; i++) {
        const grupo = Math.floor(i / 5); // 0,1,2,3 para cada grupo de 5
        const nombreCompleto = `${nombres[(i + 30) % nombres.length]} ${apellidos[(i + 25) % apellidos.length]}`;
        const ubicacion = ciudadesComunas[grupo % ciudadesComunas.length]; // Misma ubicacion por grupo

        clientes.push({
            rut: `60.${2000 + i}.000-${(i % 10)}`,
            nombre: nombreCompleto,
            ciudad: ubicacion.ciudad,
            comuna: ubicacion.comuna,
            fono: telefones[(i + 24) % telefones.length],
            fecha_registro: fechasEspecificas[i]
        });
    }

    return clientes;
}

async function insertarDatos() {
    let insertados = 0;
    let omitidos = 0;

    for (const cliente of clientesPrueba) {
        const sql = cliente.fecha_registro ? 
            `INSERT OR IGNORE INTO clientes (rut, nombre, ciudad, comuna, fono, fecha_registro) VALUES (?, ?, ?, ?, ?, ?)` :
            `INSERT OR IGNORE INTO clientes (rut, nombre, ciudad, comuna, fono) VALUES (?, ?, ?, ?, ?)`;

        const params = cliente.fecha_registro ? 
            [cliente.rut, cliente.nombre, cliente.ciudad, cliente.comuna, cliente.fono, cliente.fecha_registro] :
            [cliente.rut, cliente.nombre, cliente.ciudad, cliente.comuna, cliente.fono];

        await new Promise((resolve) => {
            db.run(sql, params, function(err) {
                if (err) {
                    console.log(`Error con ${cliente.rut}: ${err.message}`);
                    omitidos++;
                } else if (this.changes > 0) {
                    console.log(`✓ Agregado: ${cliente.rut} - ${cliente.nombre} (${cliente.ciudad} - ${cliente.comuna})`);
                    insertados++;
                } else {
                    console.log(`⊘ Ya existe: ${cliente.rut}`);
                    omitidos++;
                }
                resolve();
            });
        });
    }

    console.log('\n==========================================');
    console.log(`  Datos de prueba insertados`);
    console.log(`  Nuevos: ${insertados}`);
    console.log(`  Omitidos (ya existían): ${omitidos}`);
    console.log('==========================================');

    db.close();
}
