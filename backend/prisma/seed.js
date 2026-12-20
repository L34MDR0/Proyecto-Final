// Datos iniciales: usuarios, categorías, un proveedor y productos de ejemplo
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('Admin2026!', 10);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@motorcentro.pe' },
    update: {},
    create: { nombre: 'Administrador', email: 'admin@motorcentro.pe', passwordHash: hash, rol: 'ADMIN' },
  });
  await prisma.usuario.upsert({
    where: { email: 'ventas@motorcentro.pe' },
    update: {},
    create: { nombre: 'Vendedor', email: 'ventas@motorcentro.pe', passwordHash: await bcrypt.hash('Ventas2026!', 10), rol: 'VENDEDOR' },
  });

  const proveedor = await prisma.proveedor.upsert({
    where: { ruc: '20123456789' }, update: {},
    create: { ruc: '20123456789', razonSocial: 'Distribuidora Forestal del Sur S.A.C.', telefono: '084000000' },
  });

  // Catálogo real: lo genera backend/scripts/importar_catalogo.py a partir de la carpeta Productos/.
  const catalogo = JSON.parse(readFileSync(new URL('./catalogo.json', import.meta.url), 'utf-8'));

  const cat = {};
  for (const { slug, nombre, imagenUrl } of catalogo.categorias) {
    cat[slug] = await prisma.categoria.upsert({
      where: { slug },
      update: { nombre, imagenUrl, activo: true },
      create: { nombre, slug, imagenUrl },
    });
  }
  // Categorías de la versión anterior que ya no tienen productos.
  await prisma.categoria.updateMany({
    where: { slug: { notIn: catalogo.categorias.map((c) => c.slug) } },
    data: { activo: false },
  });

  // Productos de ejemplo de la primera versión: se desactivan (no se borran, por si tienen ventas).
  await prisma.producto.updateMany({
    where: { sku: { in: ['BON-CS55', 'GEN-042', 'GUA-PRO', 'REP-CAD20', 'REP-FIL01', 'ACE-2T1L'] } },
    data: { activo: false, destacado: false },
  });

  for (const p of catalogo.productos) {
    // Datos de la ficha: se actualizan en cada seed. Precio, costo y stock se manejan desde el panel.
    const ficha = {
      nombre: p.nombre, marca: p.marca, modelo: p.modelo, descripcion: p.descripcion,
      caracteristicas: p.caracteristicas, imagenUrl: p.imagenUrl, imagenes: p.imagenes,
      destacado: p.destacado, activo: true, categoriaId: cat[p.categoria].id,
    };
    await prisma.producto.upsert({
      where: { sku: p.sku },
      update: ficha,
      create: { sku: p.sku, ...ficha, costo: 0, precioVenta: null, stock: 0, stockMinimo: 1, proveedorId: proveedor.id },
    });
  }

  console.log('Datos iniciales cargados. Usuario: admin@motorcentro.pe / Admin2026!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
