import { prisma } from '../config/prisma.js';
import { registrarMovimiento } from '../services/inventario.service.js';
import { ok, paginacion, metaPaginacion } from '../utils/http.js';

export async function alertas(_req, res) {
  const productos = await prisma.producto.findMany({
    where: { activo: true, stock: { lte: prisma.producto.fields.stockMinimo } },
    select: { id: true, sku: true, nombre: true, stock: true, stockMinimo: true, ubicacion: true },
    orderBy: { stock: 'asc' },
  });
  return ok(res, productos);
}

export async function listarMovimientos(req, res) {
  const pag = paginacion(req.query);
  const where = req.query.productoId ? { productoId: Number(req.query.productoId) } : {};
  const [total, movimientos] = await prisma.$transaction([
    prisma.movimientoInventario.count({ where }),
    prisma.movimientoInventario.findMany({
      where, skip: pag.skip, take: pag.limit, orderBy: { fecha: 'desc' },
      include: { producto: { select: { sku: true, nombre: true } }, usuario: { select: { nombre: true } } },
    }),
  ]);
  return ok(res, movimientos, metaPaginacion(total, pag));
}

export async function crearMovimiento(req, res) {
  const movimiento = await registrarMovimiento(req.body, req.usuario.id);
  return ok(res, movimiento, null, 201);
}
