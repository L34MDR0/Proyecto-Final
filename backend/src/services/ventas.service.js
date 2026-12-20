import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

const D = (n) => new Prisma.Decimal(n);

/**
 * Registra una venta completa en UNA transacción:
 *  1. Valida productos, precios y stock.
 *  2. Descuenta el stock (con condición stock >= cantidad para evitar ventas simultáneas).
 *  3. Crea la venta, su detalle y los movimientos de inventario (SALIDA).
 * Si algo falla, no se guarda nada.
 */
export async function crearVenta({ clienteId, metodoPago, descuento, items }, usuarioId) {
  // Agrupa líneas repetidas del mismo producto
  const cantidades = new Map();
  for (const { productoId, cantidad } of items) {
    cantidades.set(productoId, (cantidades.get(productoId) || 0) + cantidad);
  }

  return prisma.$transaction(async (tx) => {
    const productos = await tx.producto.findMany({ where: { id: { in: [...cantidades.keys()] }, activo: true } });
    if (productos.length !== cantidades.size) throw ApiError.badRequest('Uno o más productos no existen o están inactivos');

    const detalles = [];
    let subtotal = D(0);
    for (const p of productos) {
      const cantidad = cantidades.get(p.id);
      if (p.precioVenta === null) throw ApiError.badRequest(`"${p.nombre}" no tiene precio de venta registrado`);
      if (p.stock < cantidad) {
        throw ApiError.conflict('STOCK_INSUFICIENTE', `Stock insuficiente para "${p.nombre}"`, {
          [`producto_${p.id}`]: `Disponible: ${p.stock}, solicitado: ${cantidad}`,
        });
      }
      const sub = p.precioVenta.mul(cantidad);
      subtotal = subtotal.add(sub);
      detalles.push({ producto: p, cantidad, sub });
    }

    const desc = D(descuento || 0);
    if (desc.gt(subtotal)) throw ApiError.badRequest('El descuento no puede ser mayor al subtotal', { descuento: 'Excede el subtotal' });

    // Código temporal único; luego se reemplaza por V-000001, V-000002…
    const venta = await tx.venta.create({
      data: {
        codigo: `T${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        clienteId: clienteId || null,
        usuarioId,
        metodoPago,
        subtotal,
        descuento: desc,
        total: subtotal.sub(desc),
      },
    });

    for (const { producto: p, cantidad, sub } of detalles) {
      // Descuento atómico: solo actualiza si todavía hay stock suficiente
      const { count } = await tx.producto.updateMany({
        where: { id: p.id, stock: { gte: cantidad } },
        data: { stock: { decrement: cantidad } },
      });
      if (count === 0) throw ApiError.conflict('STOCK_INSUFICIENTE', `El stock de "${p.nombre}" cambió, intenta nuevamente`);

      await tx.detalleVenta.create({
        data: { ventaId: venta.id, productoId: p.id, cantidad, precioUnitario: p.precioVenta, costoUnitario: p.costo, subtotal: sub },
      });
      await tx.movimientoInventario.create({
        data: {
          productoId: p.id, tipo: 'SALIDA', cantidad: -cantidad, usuarioId, ventaId: venta.id,
          stockAnterior: p.stock, stockNuevo: p.stock - cantidad, motivo: 'Venta',
        },
      });
    }

    return tx.venta.update({
      where: { id: venta.id },
      data: { codigo: `V-${String(venta.id).padStart(6, '0')}` },
      include: { detalles: { include: { producto: { select: { sku: true, nombre: true } } } }, cliente: true },
    });
  });
}

/** Anula una venta y repone el stock de cada producto (movimiento ANULACION). */
export async function anularVenta(id, motivo, usuarioId) {
  return prisma.$transaction(async (tx) => {
    const venta = await tx.venta.findUnique({ where: { id }, include: { detalles: true } });
    if (!venta) throw ApiError.notFound('Venta');
    if (venta.estado === 'ANULADA') throw ApiError.conflict('VENTA_YA_ANULADA', 'La venta ya fue anulada');

    for (const d of venta.detalles) {
      const p = await tx.producto.update({ where: { id: d.productoId }, data: { stock: { increment: d.cantidad } } });
      await tx.movimientoInventario.create({
        data: {
          productoId: d.productoId, tipo: 'ANULACION', cantidad: d.cantidad, usuarioId, ventaId: venta.id,
          stockAnterior: p.stock - d.cantidad, stockNuevo: p.stock, motivo: `Anulación ${venta.codigo}`,
        },
      });
    }

    return tx.venta.update({ where: { id }, data: { estado: 'ANULADA', motivoAnulacion: motivo } });
  });
}
