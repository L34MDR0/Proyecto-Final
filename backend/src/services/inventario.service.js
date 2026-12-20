import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Registra una entrada (compra) o un ajuste manual de stock.
 * Todo ocurre en una transacción: se actualiza el stock y se guarda el movimiento.
 */
export async function registrarMovimiento({ productoId, tipo, cantidad, motivo }, usuarioId) {
  return prisma.$transaction(async (tx) => {
    const producto = await tx.producto.findUnique({ where: { id: productoId } });
    if (!producto || !producto.activo) throw ApiError.notFound('Producto');

    const stockNuevo = producto.stock + cantidad;
    if (stockNuevo < 0) {
      throw ApiError.conflict('STOCK_NEGATIVO', `El ajuste dejaría el stock en ${stockNuevo}`, {
        cantidad: `Stock actual: ${producto.stock}`,
      });
    }

    await tx.producto.update({ where: { id: productoId }, data: { stock: stockNuevo } });
    return tx.movimientoInventario.create({
      data: { productoId, tipo, cantidad, motivo, usuarioId, stockAnterior: producto.stock, stockNuevo },
      include: { producto: { select: { id: true, sku: true, nombre: true } } },
    });
  });
}
