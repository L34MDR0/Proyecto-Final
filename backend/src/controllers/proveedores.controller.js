import { prisma } from '../config/prisma.js';
import { ok } from '../utils/http.js';

export async function listar(_req, res) {
  return ok(res, await prisma.proveedor.findMany({ where: { activo: true }, orderBy: { razonSocial: 'asc' } }));
}

export async function crear(req, res) {
  return ok(res, await prisma.proveedor.create({ data: req.body }), null, 201);
}

export async function actualizar(req, res) {
  return ok(res, await prisma.proveedor.update({ where: { id: Number(req.params.id) }, data: req.body }));
}
