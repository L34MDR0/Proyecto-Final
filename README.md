# Motorcentro Pichari – Sistema Web de Gestión Comercial e Inventario

Proyecto Final Integrador · Desarrollo Web 2026 · Huanca Salva, Jadir Leandro

Sistema web para una tienda de maquinaria, herramientas y repuestos (La Pampa – Km 109, Madre de Dios).
Tiene dos partes que usan la misma base de datos:

- **Sitio público:** catálogo con buscador, filtro por categoría, detalle con galería de fotos y consulta por WhatsApp.
- **Panel de administración:** dashboard, productos, inventario, ventas, clientes y reportes.

## Sistema en línea

| Parte | Dirección |
|---|---|
| Sitio web y panel (Vercel) | https://motorcentro-pichari.vercel.app |
| Panel de administración | https://motorcentro-pichari.vercel.app/admin |
| Backend / API (Render) | https://motorcentro-api.onrender.com |

El backend usa el plan gratuito de Render: si estuvo sin uso, la primera carga puede tardar cerca de un minuto.
Cada `git push` a `main` vuelve a publicar el frontend en Vercel. El backend se actualiza en Render con **Manual Deploy → Deploy latest commit** (se conectó por la URL pública del repositorio).

## Tecnologías

| Capa | Tecnología | Carpeta |
|---|---|---|
| Frontend (SPA) | React 19 + Vite + React Router | `frontend/` |
| Backend (API REST) | Node.js + Express + Zod + JWT + bcrypt | `backend/` |
| Base de datos | PostgreSQL + Prisma ORM | `backend/prisma/` |

Las carpetas `WEB/` y `ADMIN/` son el prototipo HTML/CSS de la Fase 1. Sus estilos se reutilizan
en `frontend/src/styles/site.css` y `admin.css`.

## Requisitos

- Node.js 20 o superior
- PostgreSQL 15 o superior
- Python 3 con Pillow (solo para volver a importar el catálogo)

## Instalación

```bash
# 1) Backend
cd backend
cp .env.example .env          # editar DATABASE_URL y JWT_SECRET
npm install
npx prisma migrate dev        # crea las tablas
npm run db:seed               # usuarios, categorías y los 63 productos
npm run dev                   # http://localhost:4000

# 2) Frontend (otra terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

En VS Code también se puede usar `Ctrl + Shift + B` (tarea "Iniciar todo" en `.vscode/tasks.json`).

| Página | Dirección |
|---|---|
| Sitio público | http://localhost:5173 |
| Panel | http://localhost:5173/admin |
| Backend (estado y endpoints) | http://localhost:4000 |
| Prisma Studio (`npm run db:studio`) | http://localhost:5555 |

### Usuarios de prueba (creados por el seed)

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@motorcentro.pe | Admin2026! |
| VENDEDOR | ventas@motorcentro.pe | Ventas2026! |

Si el backend no está encendido, el panel permite "Entrar en modo demostración" con datos de ejemplo.

## Variables de entorno (`backend/.env`)

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL (`postgresql://usuario:clave@host:5432/motorcentro`) |
| `PORT` | Puerto del backend (4000) |
| `CORS_ORIGIN` | Dirección del frontend que puede usar la API |
| `JWT_SECRET` | Clave para firmar los tokens de sesión |
| `JWT_EXPIRES_IN` | Duración de la sesión (8h) |

El archivo `.env` no se sube al repositorio (está en `.gitignore`); `.env.example` sirve de plantilla.

## Scripts del backend

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la API y la reinicia al guardar cambios |
| `npm start` | Inicia la API (producción) |
| `npm run db:migrate` | Crea o aplica migraciones de Prisma |
| `npm run db:seed` | Carga usuarios, categorías y catálogo |
| `npm run db:studio` | Abre Prisma Studio para ver las tablas |
| `npm test` | Ejecuta las 27 pruebas automáticas de la API (en la base `motorcentro_test`) |

## Estructura

```
Proyecto final/
├── WEB/  ADMIN/                 prototipo HTML + CSS (Fase 1)
├── Productos/                   fichas del catálogo original (las fotos originales no se suben)
├── DOCUMENTACION/               diagramas, capturas y PDF de las fases
├── frontend/
│   ├── vite.config.js           proxy /api → http://localhost:4000
│   ├── public/imagenes/         logo y fotos optimizadas de productos
│   └── src/
│       ├── main.jsx  App.jsx    punto de entrada y rutas
│       ├── config/negocio.js    dirección y números de WhatsApp
│       ├── services/api.js      cliente HTTP (fetch + token)
│       ├── hooks/useApi.js      carga de datos y modo demostración
│       ├── context/AuthContext.jsx   sesión del usuario
│       ├── routes/ProtectedRoute.jsx protege las páginas del panel
│       ├── data/                catálogo para el modo demostración
│       ├── layouts/             PublicLayout y AdminLayout
│       ├── components/          public/ y admin/
│       ├── pages/public/        Home, Catalogo, ProductoDetalle
│       ├── pages/admin/         Login, Dashboard, Productos, ProductoForm, Inventario,
│       │                        Ventas, NuevaVenta, Clientes, Reportes
│       └── styles/
└── backend/
    ├── prisma/schema.prisma     modelo de datos (8 tablas)
    ├── prisma/migrations/       migraciones
    ├── prisma/seed.js           datos iniciales
    ├── prisma/catalogo.json     catálogo procesado
    ├── scripts/importar_catalogo.py
    └── src/
        ├── server.js  app.js
        ├── config/              variables de entorno y Prisma
        ├── routes/index.js      endpoints /api
        ├── middlewares/         auth (JWT y roles), validate (Zod), errorHandler
        ├── validators/          esquemas Zod
        ├── controllers/         reciben la petición y responden
        ├── services/            ventas e inventario (transacciones)
        └── utils/               ApiError, respuestas y paginación
```

## Pruebas

```bash
cd backend
npm test
```

Las pruebas usan la base de datos `motorcentro_test` (se crea sola con las migraciones y el seed), así no
modifican los datos reales. Cubren autenticación, roles, catálogo, CRUD de productos, inventario, ventas,
anulaciones, reportes, clientes y usuarios. La colección de Postman está en `backend/postman/`.

## API

Base: `http://localhost:4000/api`. Las rutas del catálogo son públicas; las demás necesitan
`Authorization: Bearer <token>` y algunas un rol específico. La lista completa se ve en http://localhost:4000.

| Recurso | Endpoints principales |
|---|---|
| Autenticación | `POST /auth/login`, `GET /auth/me` |
| Catálogo público | `GET /catalogo/categorias`, `GET /catalogo/productos`, `GET /catalogo/productos/:id` |
| Productos | `GET/POST /productos`, `GET/PUT/DELETE /productos/:id` |
| Inventario | `GET /inventario/alertas`, `GET/POST /inventario/movimientos` |
| Ventas | `GET/POST /ventas`, `GET /ventas/:id`, `PATCH /ventas/:id/anular` |
| Clientes y proveedores | `GET/POST/PUT /clientes`, `GET/POST/PUT /proveedores` |
| Usuarios (solo ADMIN) | `GET/POST /usuarios`, `PUT /usuarios/:id` |
| Reportes | `GET /reportes/resumen`, `/ventas`, `/mas-vendidos`, `/inventario` |

Todas las respuestas tienen el formato `{ ok, data, meta }` o `{ ok: false, error: { code, message, details } }`.

## Catálogo de productos e imágenes

El catálogo real está en `Productos/Catalogo_WhatsApp_Productos/` (una carpeta por producto con sus
fotos y su ficha `informacion.txt`). Para pasarlo al sistema:

```bash
python backend/scripts/importar_catalogo.py   # comprime las fotos y genera catalogo.json
cd backend && npm run db:seed                 # carga o actualiza los productos en la base
```

- Las fotos quedan en `frontend/public/imagenes/productos/<producto>/1.jpg, 2.jpg…` (máx. 1000 px).
- El seed actualiza nombre, descripción, características, fotos y categoría, pero **no** toca precio,
  costo ni stock: esos se manejan desde el panel.
- Si falta una imagen se muestra `sin-imagen.svg`.
