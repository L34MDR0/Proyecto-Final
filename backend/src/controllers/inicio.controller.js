// Página de inicio del backend (GET /): muestra el estado de la API y la base de datos,
// y la lista de endpoints. La API en sí vive bajo /api.
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

// Endpoints documentados: [método, ruta, descripción, acceso]
export const ENDPOINTS = [
  ['GET', '/api/health', 'Estado del servidor', 'Público'],
  ['GET', '/api/catalogo/categorias', 'Categorías activas del sitio', 'Público'],
  ['GET', '/api/catalogo/productos', 'Catálogo público (q, categoria, destacado, page, limit)', 'Público'],
  ['GET', '/api/catalogo/productos/:id', 'Detalle de un producto', 'Público'],
  ['POST', '/api/auth/login', 'Iniciar sesión (devuelve token JWT)', 'Público'],
  ['GET', '/api/auth/me', 'Perfil del usuario conectado', 'Token'],
  ['GET', '/api/productos', 'Productos con costo y stock', 'Token'],
  ['POST', '/api/productos', 'Crear producto', 'Admin / Almacén'],
  ['PUT', '/api/productos/:id', 'Editar producto', 'Admin / Almacén'],
  ['GET', '/api/categorias', 'Categorías (gestión)', 'Token'],
  ['GET', '/api/inventario/alertas', 'Productos con stock bajo', 'Token'],
  ['GET', '/api/inventario/movimientos', 'Historial de inventario', 'Token'],
  ['POST', '/api/inventario/movimientos', 'Entrada o ajuste de stock', 'Admin / Almacén'],
  ['GET', '/api/ventas', 'Listado de ventas', 'Token'],
  ['POST', '/api/ventas', 'Registrar venta', 'Admin / Vendedor'],
  ['PATCH', '/api/ventas/:id/anular', 'Anular venta', 'Admin'],
  ['GET', '/api/clientes', 'Clientes', 'Token'],
  ['GET', '/api/proveedores', 'Proveedores', 'Token'],
  ['GET', '/api/usuarios', 'Usuarios del sistema', 'Admin'],
  ['POST', '/api/usuarios', 'Registrar usuario', 'Admin'],
  ['PUT', '/api/usuarios/:id', 'Editar usuario, rol o estado', 'Admin'],
  ['GET', '/api/reportes/resumen', 'Resumen del panel', 'Token'],
  ['GET', '/api/reportes/ventas', 'Reporte de ventas por fechas', 'Admin'],
  ['GET', '/api/reportes/mas-vendidos', 'Productos más vendidos', 'Admin'],
  ['GET', '/api/reportes/inventario', 'Reporte de inventario', 'Admin / Almacén'],
];

async function estadoBaseDatos() {
  try {
    const [productos, categorias, ventas] = await Promise.all([
      prisma.producto.count({ where: { activo: true } }),
      prisma.categoria.count({ where: { activo: true } }),
      prisma.venta.count(),
    ]);
    return { conectada: true, productos, categorias, ventas };
  } catch (e) {
    return { conectada: false, error: e.message.split('\n').pop() };
  }
}

const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// GET /api → índice en JSON
export async function indiceApi(_req, res) {
  const db = await estadoBaseDatos();
  res.json({
    ok: true,
    data: {
      nombre: 'API Motorcentro Pichari',
      estado: 'up',
      baseDatos: db,
      endpoints: ENDPOINTS.map(([metodo, ruta, descripcion, acceso]) => ({ metodo, ruta, descripcion, acceso })),
    },
  });
}

// GET / → página HTML
export async function paginaInicio(_req, res) {
  const db = await estadoBaseDatos();
  const frontend = env.corsOrigins[0];
  const filas = ENDPOINTS.map(([metodo, ruta, desc, acceso]) => {
    const enlazable = metodo === 'GET' && acceso === 'Público' && !ruta.includes(':');
    const rutaHtml = enlazable ? `<a href="${ruta}">${ruta}</a>` : escapar(ruta);
    return `<tr><td><span class="m ${metodo.toLowerCase()}">${metodo}</span></td><td class="ruta">${rutaHtml}</td>
      <td>${escapar(desc)}</td><td><span class="acc ${acceso === 'Público' ? 'pub' : 'priv'}">${escapar(acceso)}</span></td></tr>`;
  }).join('');

  const dbHtml = db.conectada
    ? `<div class="card ok"><b>Base de datos conectada</b><span>PostgreSQL · motorcentro</span>
         <div class="nums"><div><strong>${db.productos}</strong>productos</div><div><strong>${db.categorias}</strong>categorías</div><div><strong>${db.ventas}</strong>ventas</div></div></div>`
    : `<div class="card err"><b>Base de datos sin conexión</b><span>${escapar(db.error)}</span>
         <p>Revisa que PostgreSQL esté encendido y que <code>DATABASE_URL</code> en <code>backend/.env</code> sea correcta.</p></div>`;

  res.type('html').send(`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>API · Motorcentro Pichari</title>
<style>
  :root { --navy:#111827; --gold:#f5b800; --gray:#6b7280; --line:#e5e7eb; }
  * { box-sizing:border-box; } body { margin:0; font-family:system-ui,Segoe UI,Arial,sans-serif; background:#f4f6f8; color:#1f2937; }
  header { background:var(--navy); color:#fff; padding:28px 0; }
  .wrap { max-width:1000px; margin:0 auto; padding:0 20px; }
  header small { color:var(--gold); font-weight:700; letter-spacing:.12em; font-size:12px; }
  header h1 { margin:6px 0 4px; font-size:28px; } header p { margin:0; color:#cbd5e1; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:16px; margin:24px 0; }
  .card { background:#fff; border-radius:14px; padding:18px 20px; box-shadow:0 4px 16px rgba(0,0,0,.06); border-left:5px solid var(--line); display:grid; gap:4px; }
  .card.ok { border-color:#16a34a; } .card.err { border-color:#dc2626; } .card.info { border-color:var(--gold); }
  .card span, .card p { color:var(--gray); font-size:14px; margin:0; }
  .nums { display:flex; gap:22px; margin-top:8px; } .nums div { font-size:13px; color:var(--gray); } .nums strong { display:block; font-size:22px; color:var(--navy); }
  .btn { display:inline-block; margin-top:8px; background:var(--gold); color:var(--navy); font-weight:700; padding:9px 14px; border-radius:8px; text-decoration:none; width:fit-content; }
  h2 { font-size:18px; margin:28px 0 10px; }
  table { width:100%; border-collapse:collapse; background:#fff; border-radius:14px; overflow:hidden; box-shadow:0 4px 16px rgba(0,0,0,.06); font-size:14px; }
  td { padding:10px 14px; border-bottom:1px solid var(--line); vertical-align:middle; }
  .ruta { font-family:Consolas,monospace; } a { color:#1d4ed8; }
  .m { font-family:Consolas,monospace; font-size:12px; font-weight:700; padding:3px 7px; border-radius:5px; color:#fff; }
  .get { background:#16a34a; } .post { background:#2563eb; } .put { background:#d97706; } .patch { background:#7c3aed; } .delete { background:#dc2626; }
  .acc { font-size:12px; padding:3px 8px; border-radius:20px; white-space:nowrap; } .pub { background:#dcfce7; color:#166534; } .priv { background:#fef3c7; color:#92400e; }
  footer { color:var(--gray); font-size:13px; margin:24px 0 40px; }
  code { background:#f1f5f9; padding:1px 5px; border-radius:4px; }
</style></head>
<body>
<header><div class="wrap"><small>BACKEND · API REST</small><h1>Motorcentro Pichari</h1>
<p>Servidor Express funcionando en el puerto ${env.port}. Los datos se consultan en las rutas <code style="background:#1f2937;color:#fde68a">/api/…</code></p></div></header>
<main class="wrap">
  <div class="grid">
    <div class="card ok"><b>Servidor activo</b><span>${escapar(new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' }))}</span>
      <a class="btn" href="/api/health">Probar /api/health</a></div>
    ${dbHtml}
    <div class="card info"><b>Página web (frontend)</b><span>El sitio y el panel de administración se ven aquí:</span>
      <a class="btn" href="${escapar(frontend)}">Abrir ${escapar(frontend)}</a></div>
  </div>
  <h2>Endpoints</h2>
  <table><tbody>${filas}</tbody></table>
  <footer>Las rutas con acceso "Token" o con rol requieren iniciar sesión (cabecera <code>Authorization: Bearer &lt;token&gt;</code>).
  Índice en JSON: <a href="/api">/api</a></footer>
</main></body></html>`);
}
