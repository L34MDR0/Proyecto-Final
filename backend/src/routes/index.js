import { Router } from 'express';
import { asyncHandler as h } from '../utils/http.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import * as S from '../validators/schemas.js';

import * as auth from '../controllers/auth.controller.js';
import * as catalogo from '../controllers/catalogo.controller.js';
import * as categorias from '../controllers/categorias.controller.js';
import * as productos from '../controllers/productos.controller.js';
import * as inventario from '../controllers/inventario.controller.js';
import * as ventas from '../controllers/ventas.controller.js';
import * as clientes from '../controllers/clientes.controller.js';
import * as proveedores from '../controllers/proveedores.controller.js';
import * as reportes from '../controllers/reportes.controller.js';
import * as usuarios from '../controllers/usuarios.controller.js';

const router = Router();
const ADMIN = permitirRoles('ADMIN');
const GESTION = permitirRoles('ADMIN', 'ALMACEN');
const VENTA = permitirRoles('ADMIN', 'VENDEDOR');

// ---------- Salud del servidor ----------
router.get('/health', (_req, res) => res.json({ ok: true, data: { status: 'up', fecha: new Date() } }));

// ---------- Autenticación ----------
router.post('/auth/login', validate(S.loginSchema), h(auth.login));
router.get('/auth/me', verificarToken, h(auth.perfil));

// ---------- Catálogo público (sin token) ----------
router.get('/catalogo/categorias', h(catalogo.listarCategorias));
router.get('/catalogo/productos', h(catalogo.listarProductos));
router.get('/catalogo/productos/:id', h(catalogo.obtenerProducto));

// A partir de aquí todas las rutas requieren sesión
router.use(verificarToken);

// ---------- Categorías ----------
router.get('/categorias', h(categorias.listar));
router.post('/categorias', ADMIN, validate(S.categoriaSchema), h(categorias.crear));
router.put('/categorias/:id', ADMIN, validate(S.categoriaSchema.partial()), h(categorias.actualizar));
router.delete('/categorias/:id', ADMIN, h(categorias.desactivar));

// ---------- Productos ----------
router.get('/productos', h(productos.listar));
router.get('/productos/:id', h(productos.obtener));
router.post('/productos', GESTION, validate(S.productoSchema), h(productos.crear));
router.put('/productos/:id', GESTION, validate(S.productoUpdateSchema), h(productos.actualizar));
router.delete('/productos/:id', ADMIN, h(productos.desactivar));

// ---------- Inventario ----------
router.get('/inventario/alertas', h(inventario.alertas));
router.get('/inventario/movimientos', h(inventario.listarMovimientos));
router.post('/inventario/movimientos', GESTION, validate(S.movimientoSchema), h(inventario.crearMovimiento));

// ---------- Ventas ----------
router.get('/ventas', h(ventas.listar));
router.get('/ventas/:id', h(ventas.obtener));
router.post('/ventas', VENTA, validate(S.ventaSchema), h(ventas.crear));
router.patch('/ventas/:id/anular', ADMIN, validate(S.anularSchema), h(ventas.anular));

// ---------- Clientes ----------
router.get('/clientes', h(clientes.listar));
router.get('/clientes/:id', h(clientes.obtener));
router.post('/clientes', VENTA, validate(S.clienteSchema), h(clientes.crear));
router.put('/clientes/:id', VENTA, validate(S.clienteSchema), h(clientes.actualizar));

// ---------- Proveedores ----------
router.get('/proveedores', h(proveedores.listar));
router.post('/proveedores', GESTION, validate(S.proveedorSchema), h(proveedores.crear));
router.put('/proveedores/:id', GESTION, validate(S.proveedorSchema.partial()), h(proveedores.actualizar));

// ---------- Usuarios (solo administrador) ----------
router.get('/usuarios', ADMIN, h(usuarios.listar));
router.post('/usuarios', ADMIN, validate(S.usuarioSchema), h(usuarios.crear));
router.put('/usuarios/:id', ADMIN, validate(S.usuarioUpdateSchema), h(usuarios.actualizar));

// ---------- Reportes ----------
router.get('/reportes/resumen', h(reportes.resumen));
router.get('/reportes/ventas', ADMIN, validate(S.rangoFechasSchema, 'query'), h(reportes.ventas));
router.get('/reportes/mas-vendidos', ADMIN, validate(S.rangoFechasSchema, 'query'), h(reportes.masVendidos));
router.get('/reportes/inventario', GESTION, h(reportes.inventario));

export default router;
