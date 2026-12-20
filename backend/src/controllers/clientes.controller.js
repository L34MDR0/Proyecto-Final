import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { ok, paginacion, metaPaginacion } from '../utils/http.js';

export async function listar(req, res) {
  const pag = paginacion(req.query);
  const q = req.query.q ? String(req.query.q) : '';
  const where = q
    ? { OR: [{ nombre: { contains: q, mode: 'insensitive' } }, { numeroDocumento: { contains: q } }] }
    : {};
  const [total, clientes] = await prisma.$transaction([
    prisma.cliente.count({ where }),
    prisma.cliente.findMany({ where, skip: pag.skip, take: pag.limit, orderBy: { nombre: 'asc' } }),
  ]);
  return ok(res, clientes, metaPaginacion(total, pag));
}

export async function obtener(req, res) {
  const cliente = await prisma.cliente.findUnique({
    where: { id: Number(req.params.id) },
    include: { ventas: { orderBy: { fecha: 'desc' }, take: 10 } },
  });
  if (!cliente) throw ApiError.notFound('Cliente');
  return ok(res, cliente);
}

export async function crear(req, res) {
  return ok(res, await prisma.cliente.create({ data: req.body }), null, 201);
}

export async function actualizar(req, res) {
  return ok(res, await prisma.cliente.update({ where: { id: Number(req.params.id) }, data: req.body }));
}
