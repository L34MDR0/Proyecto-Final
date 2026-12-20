// Pruebas de la API REST (integración): levantan la app en un puerto libre y
// hacen peticiones reales contra la base de datos de pruebas.
// Se ejecutan con: npm test
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

let server;
let base;
const tokens = {};
const datos = {};
// Sufijo único por ejecución: permite repetir las pruebas sin limpiar la base
const id = Date.now().toString(36).toUpperCase();
const sku = `TEST-${id}`;
const dni = String(Date.now()).slice(-8);

async function api(metodo, ruta, { body, token } = {}) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
}

const login = async (email, password) => (await api('POST', '/api/auth/login', { body: { email, password } })).json.data?.token;

before(async () => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
  tokens.admin = await login('admin@motorcentro.pe', 'Admin2026!');
  tokens.vendedor = await login('ventas@motorcentro.pe', 'Ventas2026!');
  datos.categoria = await prisma.categoria.findUnique({ where: { slug: 'herramientas' } });
});

after(async () => {
  server.close();
  await prisma.$disconnect();
});

describe('Autenticación y seguridad', () => {
  test('CP-01 · Login con credenciales correctas devuelve un token JWT', async () => {
    const r = await api('POST', '/api/auth/login', { body: { email: 'admin@motorcentro.pe', password: 'Admin2026!' } });
    assert.equal(r.status, 200);
    assert.match(r.json.data.token, /^ey/);
    assert.equal(r.json.data.usuario.rol, 'ADMIN');
  });

  test('CP-02 · Login con contraseña incorrecta responde 401 sin revelar qué falló', async () => {
    const r = await api('POST', '/api/auth/login', { body: { email: 'admin@motorcentro.pe', password: 'otra-clave' } });
    assert.equal(r.status, 401);
    assert.equal(r.json.error.code, 'CREDENCIALES_INVALIDAS');
    assert.equal(r.json.error.message, 'Correo o contraseña incorrectos');
  });

  test('CP-03 · Ruta privada sin token responde 401', async () => {
    const r = await api('GET', '/api/productos');
    assert.equal(r.status, 401);
    assert.equal(r.json.error.code, 'UNAUTHORIZED');
  });

  test('CP-04 · Token alterado responde 401 TOKEN_INVALIDO', async () => {
    const r = await api('GET', '/api/productos', { token: tokens.admin + 'x' });
    assert.equal(r.status, 401);
    assert.equal(r.json.error.code, 'TOKEN_INVALIDO');
  });

  test('CP-05 · Un vendedor no puede crear productos (403)', async () => {
    const r = await api('POST', '/api/productos', { token: tokens.vendedor, body: { sku: 'X-1', nombre: 'X', marca: 'X', costo: 1, categoriaId: datos.categoria.id } });
    assert.equal(r.status, 403);
    assert.equal(r.json.error.code, 'FORBIDDEN');
  });

  test('CP-06 · Ruta inexistente: 404 con sesión y 401 sin sesión (no revela qué rutas existen)', async () => {
    const conSesion = await api('GET', '/api/no-existe', { token: tokens.admin });
    assert.equal(conSesion.status, 404);
    assert.equal(conSesion.json.error.code, 'RUTA_NO_ENCONTRADA');
    const sinSesion = await api('GET', '/api/no-existe');
    assert.equal(sinSesion.status, 401);
  });
});

describe('Catálogo público', () => {
  test('CP-07 · Lista los 63 productos del catálogo sin exponer costo ni proveedor', async () => {
    const r = await api('GET', '/api/catalogo/productos?limit=48');
    assert.equal(r.status, 200);
    assert.equal(r.json.meta.total, 63);
    assert.equal(r.json.data[0].costo, undefined);
    assert.equal(r.json.data[0].proveedor, undefined);
  });

  test('CP-08 · Busca por código y filtra por categoría', async () => {
    const busqueda = await api('GET', '/api/catalogo/productos?q=LT5000i');
    assert.equal(busqueda.json.meta.total, 1);
    const soldadoras = await api('GET', '/api/catalogo/productos?categoria=soldadoras');
    assert.equal(soldadoras.json.meta.total, 4);
  });

  test('CP-09 · Devuelve las 7 categorías activas', async () => {
    const r = await api('GET', '/api/catalogo/categorias');
    assert.equal(r.json.data.length, 7);
  });
});

describe('Productos (CRUD)', () => {
  test('CP-10 · Crea un producto y registra el stock inicial como movimiento', async () => {
    const r = await api('POST', '/api/productos', {
      token: tokens.admin,
      body: { sku: sku.toLowerCase(), nombre: 'Producto de prueba', marca: 'Prueba', costo: 50, precioVenta: 80, stock: 10, stockMinimo: 2, categoriaId: datos.categoria.id },
    });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.sku, sku, 'el SKU se guarda en mayúsculas');
    datos.producto = r.json.data;
    const mov = await api('GET', `/api/inventario/movimientos?productoId=${datos.producto.id}`, { token: tokens.admin });
    assert.equal(mov.json.data[0].tipo, 'ENTRADA');
    assert.equal(mov.json.data[0].cantidad, 10);
  });

  test('CP-11 · Rechaza un SKU repetido con 409 DUPLICADO', async () => {
    const r = await api('POST', '/api/productos', { token: tokens.admin, body: { sku, nombre: 'Otro', marca: 'X', costo: 1, categoriaId: datos.categoria.id } });
    assert.equal(r.status, 409);
    assert.equal(r.json.error.code, 'DUPLICADO');
  });

  test('CP-12 · Rechaza datos inválidos con un mensaje por campo', async () => {
    const r = await api('POST', '/api/productos', { token: tokens.admin, body: { sku: '', costo: -5 } });
    assert.equal(r.status, 400);
    assert.equal(r.json.error.code, 'VALIDATION_ERROR');
    assert.ok(r.json.error.details.nombre);
    assert.ok(r.json.error.details.costo);
  });

  test('CP-13 · Lee el producto con su costo (solo en el panel)', async () => {
    const r = await api('GET', `/api/productos/${datos.producto.id}`, { token: tokens.admin });
    assert.equal(r.status, 200);
    assert.equal(r.json.data.costo, 50);
  });

  test('CP-14 · Actualiza el precio pero ignora un intento de cambiar el stock', async () => {
    const r = await api('PUT', `/api/productos/${datos.producto.id}`, { token: tokens.admin, body: { precioVenta: 90, stock: 999 } });
    assert.equal(r.status, 200);
    assert.equal(r.json.data.precioVenta, 90);
    assert.equal(r.json.data.stock, 10);
  });
});

describe('Inventario', () => {
  test('CP-15 · Una entrada de stock suma unidades', async () => {
    const r = await api('POST', '/api/inventario/movimientos', { token: tokens.admin, body: { productoId: datos.producto.id, tipo: 'ENTRADA', cantidad: 5, motivo: 'Compra' } });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.stockNuevo, 15);
  });

  test('CP-16 · Un ajuste que deja el stock negativo se rechaza (409)', async () => {
    const r = await api('POST', '/api/inventario/movimientos', { token: tokens.admin, body: { productoId: datos.producto.id, tipo: 'AJUSTE', cantidad: -100 } });
    assert.equal(r.status, 409);
    assert.equal(r.json.error.code, 'STOCK_NEGATIVO');
  });
});

describe('Ventas', () => {
  test('CP-17 · Registra una venta, descuenta el stock y genera el código V-', async () => {
    datos.reporteAntes = (await api('GET', '/api/reportes/ventas', { token: tokens.admin })).json.data;
    const r = await api('POST', '/api/ventas', { token: tokens.vendedor, body: { metodoPago: 'YAPE', descuento: 10, items: [{ productoId: datos.producto.id, cantidad: 3 }] } });
    assert.equal(r.status, 201);
    assert.match(r.json.data.codigo, /^V-\d{6}$/);
    assert.equal(r.json.data.total, 260); // 3 × 90 − 10
    datos.venta = r.json.data;
    const p = await api('GET', `/api/productos/${datos.producto.id}`, { token: tokens.admin });
    assert.equal(p.json.data.stock, 12);
  });

  test('CP-18 · No permite vender más unidades que el stock (409)', async () => {
    const r = await api('POST', '/api/ventas', { token: tokens.vendedor, body: { metodoPago: 'EFECTIVO', items: [{ productoId: datos.producto.id, cantidad: 500 }] } });
    assert.equal(r.status, 409);
    assert.equal(r.json.error.code, 'STOCK_INSUFICIENTE');
  });

  test('CP-19 · No permite vender un producto sin precio (400)', async () => {
    const sinPrecio = await prisma.producto.findFirst({ where: { precioVenta: null, stock: 0, activo: true } });
    await prisma.producto.update({ where: { id: sinPrecio.id }, data: { stock: 3 } });
    const r = await api('POST', '/api/ventas', { token: tokens.admin, body: { metodoPago: 'EFECTIVO', items: [{ productoId: sinPrecio.id, cantidad: 1 }] } });
    assert.equal(r.status, 400);
    assert.match(r.json.error.message, /no tiene precio/);
  });

  test('CP-20 · El reporte calcula total y ganancia de la venta', async () => {
    const r = await api('GET', '/api/reportes/ventas', { token: tokens.admin });
    const antes = datos.reporteAntes;
    assert.equal(r.json.data.cantidadVentas - antes.cantidadVentas, 1);
    assert.equal(r.json.data.totalVendido - antes.totalVendido, 260);
    assert.equal(r.json.data.ganancia - antes.ganancia, 110); // 260 − 3 × 50
  });

  test('CP-21 · Un vendedor no puede anular ventas (403)', async () => {
    const r = await api('PATCH', `/api/ventas/${datos.venta.id}/anular`, { token: tokens.vendedor, body: { motivo: 'Prueba' } });
    assert.equal(r.status, 403);
  });

  test('CP-22 · El administrador anula la venta y el stock se repone', async () => {
    const r = await api('PATCH', `/api/ventas/${datos.venta.id}/anular`, { token: tokens.admin, body: { motivo: 'Error de registro' } });
    assert.equal(r.status, 200);
    assert.equal(r.json.data.estado, 'ANULADA');
    const p = await api('GET', `/api/productos/${datos.producto.id}`, { token: tokens.admin });
    assert.equal(p.json.data.stock, 15);
  });

  test('CP-23 · Una venta anulada no se puede anular otra vez (409)', async () => {
    const r = await api('PATCH', `/api/ventas/${datos.venta.id}/anular`, { token: tokens.admin, body: { motivo: 'Otra vez' } });
    assert.equal(r.status, 409);
    assert.equal(r.json.error.code, 'VENTA_YA_ANULADA');
  });
});

describe('Clientes y usuarios', () => {
  test('CP-24 · Registra un cliente y valida el largo del DNI', async () => {
    const ok = await api('POST', '/api/clientes', { token: tokens.vendedor, body: { tipoDocumento: 'DNI', numeroDocumento: dni, nombre: 'Cliente de prueba' } });
    assert.equal(ok.status, 201);
    const mal = await api('POST', '/api/clientes', { token: tokens.vendedor, body: { tipoDocumento: 'DNI', numeroDocumento: '4587963', nombre: 'X' } });
    assert.equal(mal.status, 400);
    assert.equal(mal.json.error.details.numeroDocumento, 'El DNI tiene 8 dígitos');
  });

  test('CP-25 · El administrador registra un usuario que luego puede iniciar sesión', async () => {
    const r = await api('POST', '/api/usuarios', { token: tokens.admin, body: { nombre: 'Encargado Almacén', email: `almacen.${id}@motorcentro.pe`.toLowerCase(), rol: 'ALMACEN', password: 'Almacen2026' } });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.passwordHash, undefined, 'nunca devuelve el hash');
    assert.ok(await login(`almacen.${id}@motorcentro.pe`.toLowerCase(), 'Almacen2026'));
  });

  test('CP-26 · Rechaza contraseñas débiles y protege al propio administrador', async () => {
    const debil = await api('POST', '/api/usuarios', { token: tokens.admin, body: { nombre: 'X', email: 'x@motorcentro.pe', rol: 'VENDEDOR', password: '123' } });
    assert.equal(debil.status, 400);
    const admin = await prisma.usuario.findUnique({ where: { email: 'admin@motorcentro.pe' } });
    const propio = await api('PUT', `/api/usuarios/${admin.id}`, { token: tokens.admin, body: { activo: false } });
    assert.equal(propio.status, 400);
  });

  test('CP-27 · Desactivar un producto lo oculta del catálogo (borrado lógico)', async () => {
    const r = await api('DELETE', `/api/productos/${datos.producto.id}`, { token: tokens.admin });
    assert.equal(r.status, 200);
    const cat = await api('GET', `/api/catalogo/productos?q=${sku}`);
    assert.equal(cat.json.meta.total, 0);
    assert.ok(await prisma.producto.findUnique({ where: { id: datos.producto.id } }), 'el registro sigue existiendo');
  });
});
