import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { ok, paginacion, metaPaginacion } from '../utils/http.js';

const INCLUDE = {
  categoria: { select: { id: true, nombre: true, slug: true } },
  proveedor: { select: { id: true, razonSocial: true } },
};

// GET /api/productos?q=&categoria=&stockBajo=true&page=&limit=&orden=recientes
export async function listar(req, res) {
  const { q, categoria, stockBajo, orden } = req.query;
  const pag = paginacion(req.query, 200);
  const where = {
    activo: true,
    ...(categoria ? { categoria: { slug: String(categoria) } } : {}),
    ...(stockBajo === 'true' ? { stock: { lte: prisma.producto.fields.stockMinimo } } : {}),
    ...(q ? {
      OR: ['sku', 'nombre', 'marca', 'modelo'].map((campo) => ({ [campo]: { contains: String(q), mode: 'insensitive' } })),
    } : {}),
  };
  const [total, productos] = await prisma.$transaction([
    prisma.producto.count({ where }),
    prisma.producto.findMany({
      where, include: INCLUDE, skip: pag.skip, take: pag.limit,
      orderBy: orden === 'recientes' ? { createdAt: 'desc' } : { nombre: 'asc' },
    }),
  ]);
  return ok(res, productos, metaPaginacion(total, pag));
}

export async function obtener(req, res) {
  const producto = await prisma.producto.findUnique({ where: { id: Number(req.params.id) }, include: INCLUDE });
  if (!producto) throw ApiError.notFound('Producto');
  return ok(res, producto);
}

// El stock inicial se registra como movimiento de ENTRADA para mantener el historial
export async function crear(req, res) {
  const producto = await prisma.$transaction(async (tx) => {
    const nuevo = await tx.producto.create({ data: req.body, include: INCLUDE });
    if (nuevo.stock > 0) {
      await tx.movimientoInventario.create({
        data: {
          productoId: nuevo.id, tipo: 'ENTRADA', cantidad: nuevo.stock, stockAnterior: 0,
          stockNuevo: nuevo.stock, motivo: 'Stock inicial', usuarioId: req.usuario.id,
        },
      });
    }
    return nuevo;
  });
  return ok(res, producto, null, 201);
}

export async function actualizar(req, res) {
  const producto = await prisma.producto.update({
    where: { id: Number(req.params.id) }, data: req.body, include: INCLUDE,
  });
  return ok(res, producto);
}

// Borrado lógico: el producto conserva su historial de ventas
export async function desactivar(req, res) {
  await prisma.producto.update({ where: { id: Number(req.params.id) }, data: { activo: false } });
  return ok(res, { id: Number(req.params.id), activo: false });
}
