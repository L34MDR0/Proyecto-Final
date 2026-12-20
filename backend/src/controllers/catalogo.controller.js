// Endpoints PÚBLICOS: nunca devuelven costo, proveedor ni ubicación interna
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { ok, paginacion, metaPaginacion } from '../utils/http.js';

const CAMPOS_PUBLICOS = {
  id: true, sku: true, nombre: true, marca: true, modelo: true, descripcion: true,
  caracteristicas: true, precioVenta: true, stock: true, imagenUrl: true, imagenes: true, destacado: true,
  categoria: { select: { id: true, nombre: true, slug: true } },
};

export async function listarCategorias(_req, res) {
  const categorias = await prisma.categoria.findMany({ where: { activo: true }, orderBy: { id: 'asc' } });
  // Las categorías con foto se muestran primero.
  categorias.sort((a, b) => Number(!a.imagenUrl) - Number(!b.imagenUrl));
  return ok(res, categorias);
}

export async function listarProductos(req, res) {
  const { q, categoria, destacado } = req.query;
  const pag = paginacion(req.query, 48);
  const where = {
    activo: true,
    ...(categoria ? { categoria: { slug: String(categoria) } } : {}),
    ...(destacado === 'true' ? { destacado: true } : {}),
    ...(q ? {
      OR: ['sku', 'nombre', 'marca', 'modelo'].map((campo) => ({ [campo]: { contains: String(q), mode: 'insensitive' } })),
    } : {}),
  };
  const [total, productos] = await prisma.$transaction([
    prisma.producto.count({ where }),
    prisma.producto.findMany({
      where, select: CAMPOS_PUBLICOS, skip: pag.skip, take: pag.limit,
      orderBy: [{ destacado: 'desc' }, { nombre: 'asc' }],
    }),
  ]);
  return ok(res, productos, metaPaginacion(total, pag));
}

export async function obtenerProducto(req, res) {
  const producto = await prisma.producto.findFirst({
    where: { id: Number(req.params.id), activo: true },
    select: CAMPOS_PUBLICOS,
  });
  if (!producto) throw ApiError.notFound('Producto');
  return ok(res, producto);
}
