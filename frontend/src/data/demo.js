// Datos de ejemplo: se muestran solo si la API no está disponible (modo prototipo).
// El catálogo sale de catalogo.json, generado por backend/scripts/importar_catalogo.py.
import catalogo from './catalogo.json';

export const CATEGORIAS_DEMO = catalogo.categorias.map((c, i) => ({ id: i + 1, ...c }));

const catPorSlug = Object.fromEntries(CATEGORIAS_DEMO.map((c) => [c.slug, c]));

export const PRODUCTOS_DEMO = catalogo.productos.map(({ categoria, carpeta, ...p }, i) => ({
  id: i + 1, ...p, precioVenta: null, costo: 0, stock: 0, stockMinimo: 1,
  categoria: catPorSlug[categoria], categoriaId: catPorSlug[categoria].id,
}));

export const RESUMEN_DEMO = {
  productosRegistrados: 248,
  unidadesEnStock: 1386,
  productosStockBajo: 12,
  ventasMes: 18450,
  gananciaMes: 4210,
};

export const VENTAS_DEMO = [
  { id: 3, codigo: 'V-000003', fecha: '2026-11-24T15:20:00Z', cliente: { nombre: 'Rosa Quispe' }, total: 4599, metodoPago: 'YAPE', estado: 'REGISTRADA' },
  { id: 2, codigo: 'V-000002', fecha: '2026-11-23T10:05:00Z', cliente: { nombre: 'Taller El Forestal' }, total: 170, metodoPago: 'EFECTIVO', estado: 'REGISTRADA' },
  { id: 1, codigo: 'V-000001', fecha: '2026-11-22T17:45:00Z', cliente: null, total: 899, metodoPago: 'TRANSFERENCIA', estado: 'ANULADA' },
];

export const CLIENTES_DEMO = [
  { id: 1, tipoDocumento: 'DNI', numeroDocumento: '45879632', nombre: 'Rosa Quispe', telefono: '987654321' },
  { id: 2, tipoDocumento: 'RUC', numeroDocumento: '20601234567', nombre: 'Taller El Forestal', telefono: '956123478' },
];
