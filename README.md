# AgroConecta Backend

Este proyecto es un servidor básico en Node.js + Express que expone una API REST para consultar cursos agropecuarios desde una base de datos MariaDB.

## 🚀 Requisitos

- Node.js instalado
- MariaDB en funcionamiento
- Acceso a la base de datos `agroconecta`

## 📦 Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/tu-usuario/agroconecta-backend.git
cd agroconecta-backend

2. Instala las dependencias:
npm install

3. Crea un archivo .env en la raíz del proyecto:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=agroconecta
PORT=3000

⚠️ No subas el archivo .env a GitHub. Usa .env.example como plantilla.

## ▶️ Ejecución
node index.js

O para desarrollo con recarga automática:
npx nodemon index.js

📡 Endpoints disponibles
GET /api/cursos → Lista todos los cursos

GET /api/cursos/:id → Obtiene un curso por ID

🧪 Pruebas
Puedes usar Postman para probar los endpoints:

URL: http://localhost:3000/api/cursos

URL: http://localhost:3000/api/cursos/curso-cafe-001

📁 Estructura del proyecto
/backend
│
├── index.js          # Punto de entrada del servidor
├── db.js             # Conexión a MariaDB
├── routes/
│   └── cursos.js     # Rutas para cursos
├── .env              # Variables de entorno (no subir)
├── .env.example      # Plantilla de configuración
└── package.json      # Configuración del proyecto

🛡️ Seguridad
Las credenciales están protegidas en .env

CORS habilitado para consumo desde Angular
