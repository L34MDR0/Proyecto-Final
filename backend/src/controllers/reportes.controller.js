import { prisma } from '../config/prisma.js';
import { ok } from '../utils/http.js';

const inicioDeMes = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); };

// Rango de fechas: por defecto, el mes actual. "hasta" incluye el día completo.
function rango({ desde, hasta }) {
  const fin = hasta ? new Date(hasta) : new Date();
  if (hasta) fin.setHours(23, 59, 59, 999);
  return { gte: desde ? new Date(desde) : inicioDeMes(), lte: fin };
}

async function totalesVentas(fecha) {
  const detalles = await prisma.detalleVenta.findMany({
    where: { venta: { estado: 'REGISTRADA', fecha } },
    select: { cantidad: true, costoUnitario: true },
  });
  const ventas = await prisma.venta.aggregate({
    where: { estado: 'REGISTRADA', fecha },
    _sum: { total: true },
    _count: true,
  });
  const totalVendido = ventas._sum.total?.toNumber() || 0;
  const costoTotal = detalles.reduce((s, d) => s + d.costoUnitario.toNumber() * d.cantidad, 0);
  return {
    cantidadVentas: ventas._count,
    totalVendido,
    costoTotal: Math.round(costoTotal * 100) / 100,
    ganancia: Math.round((totalVendido - costoTotal) * 100) / 100,
  };
}

// GET /api/reportes/resumen — tarjetas del dashboard
export async function resumen(_req, res) {
  const [productosRegistrados, stock, productosStockBajo, mes] = await Promise.all([
    prisma.producto.count({ where: { activo: true } }),
    prisma.producto.aggregate({ where: { activo: true }, _sum: { stock: true } }),
    prisma.producto.count({ where: { activo: true, stock: { lte: prisma.producto.fields.stockMinimo } } }),
    totalesVentas(rango({})),
  ]);
  return ok(res, {
    productosRegistrados,
    unidadesEnStock: stock._sum.stock || 0,
    productosStockBajo,
    ventasMes: mes.totalVendido,
    gananciaMes: mes.ganancia,
  });
}

// GET /api/reportes/ventas?desde=2026-11-01&hasta=2026-11-30
export async function ventas(req, res) {
  return ok(res, await totalesVentas(rango(req.validado)));
}

// GET /api/reportes/mas-vendidos?desde=&hasta=&limit=5
export async function masVendidos(req, res) {
  const filtros = req.validado;
  const grupos = await prisma.detalleVenta.groupBy({
    by: ['productoId'],
    where: { venta: { estado: 'REGISTRADA', fecha: rango(filtros) } },
    _sum: { cantidad: true, subtotal: true },
    orderBy: { _sum: { cantidad: 'desc' } },
    take: filtros.limit || 5,
  });
  const productos = await prisma.producto.findMany({
    where: { id: { in: grupos.map((g) => g.productoId) } },
    select: { id: true, nombre: true, sku: true },
  });
  const nombre = Object.fromEntries(productos.map((p) => [p.id, p]));
  return ok(res, grupos.map((g) => ({
    productoId: g.productoId,
    sku: nombre[g.productoId]?.sku,
    nombre: nombre[g.productoId]?.nombre,
    unidades: g._sum.cantidad,
    total: g._sum.subtotal,
  })));
}

// GET /api/reportes/inventario — valor económico de las existencias
export async function inventario(_req, res) {
  const productos = await prisma.producto.findMany({
    where: { activo: true }, select: { stock: true, costo: true, precioVenta: true },
  });
  const valorCosto = productos.reduce((s, p) => s + p.costo.toNumber() * p.stock, 0);
  const valorVenta = productos.reduce((s, p) => s + (p.precioVenta?.toNumber() || 0) * p.stock, 0);
  return ok(res, {
    productos: productos.length,
    valorCosto: Math.round(valorCosto * 100) / 100,
    valorVenta: Math.round(valorVenta * 100) / 100,
  });
}
