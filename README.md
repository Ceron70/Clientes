# Formulario de Contacto

Aplicación web para registrar clientes con validación de RUT chileno y almacenamiento en base de datos SQLite.

## Estructura del Proyecto

```
formulario-contacto/
├── data/                    # Base de datos SQLite
│   └── bclientes.db
├── public/                  # Archivos estáticos (frontend)
│   ├── index.html          # Formulario de registro
│   ├── clientes.html       # Lista de clientes
│   ├── css/
│   │   ├── styles.css      # Estilos del formulario
│   │   └── tabla.css       # Estilos de la tabla
│   └── js/
│       ├── app.js          # Lógica del formulario
│       └── ver-clientes.js # Lógica de la lista
├── src/                     # Código del servidor (backend)
│   ├── app.js              # Punto de entrada principal
│   ├── database.js         # Conexión a SQLite
│   └── routes/
│       └── clientes.js     # Rutas de la API
├── package.json
└── README.md
```

## Requisitos

- Node.js (v14 o superior)
- npm

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar el servidor:
```bash
npm start
```

## Uso

- **Formulario**: http://localhost:3000/
- **Lista de Clientes**: http://localhost:3000/clientes
- **API**: http://localhost:3000/api/clientes

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /api/clientes | Guardar nuevo cliente |
| GET | /api/clientes | Listar todos los clientes |
| GET | /api/clientes/:rut | Buscar cliente por RUT |
| DELETE | /api/clientes/:id | Eliminar cliente por ID |

## Ejemplo de Petición

```bash
# Guardar cliente
curl -X POST http://localhost:3000/api/clientes \
  -H "Content-Type: application/json" \
  -d '{"rut":"12.345.678-9","nombre":"Juan Pérez","ciudad":"Santiago","comuna":"Providencia","fono":"+56912345678"}'

# Listar clientes
curl http://localhost:3000/api/clientes
```

## Validación de RUT

El sistema valida el RUT chileno usando el algoritmo del módulo 11. Formatos aceptados:
- `12.345.678-9`
- `12345678-9`
- `123456789`

## Base de Datos

La base de datos SQLite se crea automáticamente en `data/bclientes.db` con la siguiente estructura:

```sql
CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rut TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    ciudad TEXT NOT NULL,
    comuna TEXT NOT NULL,
    fono TEXT NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Ver Datos desde Consola

```bash
node -e "const db=require('sqlite3'); new db.Database('data/bclientes.db').all('SELECT * FROM clientes', (err, rows) => { console.log(JSON.stringify(rows, null, 2)); });"
```
