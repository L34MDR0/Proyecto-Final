import { prisma } from '../config/prisma.js';
import { ok } from '../utils/http.js';

const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export async function listar(_req, res) {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { productos: true } } },
  });
  return ok(res, categorias);
}

export async function crear(req, res) {
  const data = { ...req.body, slug: req.body.slug || slugify(req.body.nombre) };
  return ok(res, await prisma.categoria.create({ data }), null, 201);
}

export async function actualizar(req, res) {
  const categoria = await prisma.categoria.update({ where: { id: Number(req.params.id) }, data: req.body });
  return ok(res, categoria);
}

export async function desactivar(req, res) {
  await prisma.categoria.update({ where: { id: Number(req.params.id) }, data: { activo: false } });
  return ok(res, { id: Number(req.params.id), activo: false });
}
