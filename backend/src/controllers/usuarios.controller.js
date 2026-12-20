import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/http.js';

// Nunca se devuelve el hash de la contraseña
const CAMPOS = { id: true, nombre: true, email: true, rol: true, activo: true, createdAt: true };

export async function listar(_req, res) {
  const usuarios = await prisma.usuario.findMany({ select: CAMPOS, orderBy: { nombre: 'asc' } });
  return ok(res, usuarios);
}

// Registro de un usuario nuevo (solo ADMIN)
export async function crear(req, res) {
  const { password, ...datos } = req.body;
  const usuario = await prisma.usuario.create({
    data: { ...datos, passwordHash: await bcrypt.hash(password, 10) },
    select: CAMPOS,
  });
  return ok(res, usuario, null, 201);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const { password, ...datos } = req.body;
  // El administrador no puede quitarse a sí mismo el acceso ni el rol
  if (id === req.usuario.id && (datos.activo === false || (datos.rol && datos.rol !== 'ADMIN'))) {
    throw ApiError.badRequest('No puedes desactivar tu propio usuario ni quitarte el rol de administrador');
  }
  const usuario = await prisma.usuario.update({
    where: { id },
    data: { ...datos, ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}) },
    select: CAMPOS,
  });
  return ok(res, usuario);
}
