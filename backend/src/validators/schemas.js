import { z } from 'zod';

const texto = (max, msg = 'Campo obligatorio') => z.string().trim().min(1, msg).max(max, `Máximo ${max} caracteres`);
const opcional = (max) => z.string().trim().max(max).optional().nullable().transform((v) => v || null);
const dinero = z.coerce.number({ invalid_type_error: 'Debe ser un número' }).nonnegative('No puede ser negativo');
const entero = z.coerce.number({ invalid_type_error: 'Debe ser un número' }).int('Debe ser un número entero');

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo no válido'),
  password: z.string().min(1, 'Ingresa la contraseña'),
});

export const categoriaSchema = z.object({
  nombre: texto(80),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones').optional(),
  imagenUrl: opcional(300),
});

export const productoSchema = z.object({
  sku: texto(30).transform((v) => v.toUpperCase()),
  nombre: texto(150),
  marca: texto(80),
  modelo: opcional(80),
  descripcion: opcional(2000),
  caracteristicas: z.array(z.string().trim().min(1)).max(10).default([]),
  costo: dinero,
  precioVenta: dinero.nullable().optional(),
  stock: entero.nonnegative().default(0),
  stockMinimo: entero.nonnegative().default(5),
  ubicacion: opcional(50),
  imagenUrl: opcional(300),
  destacado: z.boolean().default(false),
  categoriaId: entero.positive('Selecciona una categoría'),
  proveedorId: entero.positive().nullable().optional(),
});

// Al editar no se permite cambiar el stock directamente (se hace con movimientos)
export const productoUpdateSchema = productoSchema.omit({ stock: true }).partial();

export const movimientoSchema = z
  .object({
    productoId: entero.positive(),
    tipo: z.enum(['ENTRADA', 'AJUSTE']),
    cantidad: entero.refine((n) => n !== 0, 'La cantidad no puede ser 0'),
    motivo: opcional(200),
  })
  .refine((m) => m.tipo !== 'ENTRADA' || m.cantidad > 0, { path: ['cantidad'], message: 'Una entrada debe ser positiva' });

export const ventaSchema = z.object({
  clienteId: entero.positive().nullable().optional(),
  metodoPago: z.enum(['EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA', 'TARJETA'], {
    errorMap: () => ({ message: 'Método de pago no válido' }),
  }),
  descuento: dinero.default(0),
  items: z
    .array(z.object({ productoId: entero.positive(), cantidad: entero.positive('Cantidad mínima: 1') }))
    .min(1, 'Agrega al menos un producto'),
});

export const anularSchema = z.object({ motivo: texto(200, 'Indica el motivo de anulación') });

export const clienteSchema = z
  .object({
    tipoDocumento: z.enum(['DNI', 'RUC', 'CE']).default('DNI'),
    numeroDocumento: z.string().trim().regex(/^\d+$/, 'Solo se permiten números'),
    nombre: texto(150),
    telefono: opcional(20),
    email: z.string().trim().email('Correo no válido').optional().or(z.literal('')).transform((v) => v || null),
    direccion: opcional(200),
  })
  .refine((c) => c.tipoDocumento !== 'DNI' || c.numeroDocumento.length === 8, { path: ['numeroDocumento'], message: 'El DNI tiene 8 dígitos' })
  .refine((c) => c.tipoDocumento !== 'RUC' || c.numeroDocumento.length === 11, { path: ['numeroDocumento'], message: 'El RUC tiene 11 dígitos' })
  .refine((c) => c.tipoDocumento !== 'CE' || (c.numeroDocumento.length >= 8 && c.numeroDocumento.length <= 11), { path: ['numeroDocumento'], message: 'El CE tiene entre 8 y 11 dígitos' });

export const proveedorSchema = z.object({
  ruc: z.string().trim().regex(/^\d{11}$/, 'El RUC tiene 11 dígitos'),
  razonSocial: texto(150),
  contacto: opcional(100),
  telefono: opcional(20),
  email: z.string().trim().email('Correo no válido').optional().or(z.literal('')).transform((v) => v || null),
});

const passwordSegura = z.string().min(8, 'Mínimo 8 caracteres')
  .regex(/[A-Za-z]/, 'Debe tener al menos una letra').regex(/\d/, 'Debe tener al menos un número');

export const usuarioSchema = z.object({
  nombre: texto(100),
  email: z.string().trim().toLowerCase().email('Correo no válido'),
  rol: z.enum(['ADMIN', 'VENDEDOR', 'ALMACEN'], { errorMap: () => ({ message: 'Rol no válido' }) }),
  password: passwordSegura,
  activo: z.boolean().default(true),
});

// Al editar, la contraseña es opcional (vacía = no se cambia)
export const usuarioUpdateSchema = usuarioSchema
  .extend({ password: passwordSegura.optional().or(z.literal('').transform(() => undefined)) })
  .partial();

export const rangoFechasSchema = z.object({
  desde: z.coerce.date().optional(),
  hasta: z.coerce.date().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});
