import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { crearVenta, anularVenta } from '../services/ventas.service.js';
import { ok, paginacion, metaPaginacion } from '../utils/http.js';

export async function listar(req, res) {
  const pag = paginacion(req.query);
  const { estado, desde, hasta } = req.query;
  const where = {
    ...(estado ? { estado: String(estado) } : {}),
    ...(desde || hasta ? { fecha: { ...(desde ? { gte: new Date(desde) } : {}), ...(hasta ? { lte: new Date(hasta) } : {}) } } : {}),
  };
  const [total, ventas] = await prisma.$transaction([
    prisma.venta.count({ where }),
    prisma.venta.findMany({
      where, skip: pag.skip, take: pag.limit, orderBy: { fecha: 'desc' },
      include: { cliente: { select: { nombre: true } }, usuario: { select: { nombre: true } } },
    }),
  ]);
  return ok(res, ventas, metaPaginacion(total, pag));
}

export async function obtener(req, res) {
  const venta = await prisma.venta.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      cliente: true,
      usuario: { select: { nombre: true } },
      detalles: { include: { producto: { select: { sku: true, nombre: true } } } },
    },
  });
  if (!venta) throw ApiError.notFound('Venta');
  return ok(res, venta);
}

export async function crear(req, res) {
  const venta = await crearVenta(req.body, req.usuario.id);
  return ok(res, venta, null, 201);
}

export async function anular(req, res) {
  const venta = await anularVenta(Number(req.params.id), req.body.motivo, req.usuario.id);
  return ok(res, venta);
}
