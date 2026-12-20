import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/http.js';

export async function login(req, res) {
  const { email, password } = req.body;
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const valido = usuario && usuario.activo && (await bcrypt.compare(password, usuario.passwordHash));
  // Mismo mensaje para correo o contraseña incorrectos (no revela cuál falló)
  if (!valido) throw new ApiError(401, 'CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos');

  const datos = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
  const token = jwt.sign(datos, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  return ok(res, { token, usuario: datos });
}

export async function perfil(req, res) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: req.usuario.id },
    select: { id: true, nombre: true, email: true, rol: true },
  });
  if (!usuario) throw ApiError.notFound('Usuario');
  return ok(res, usuario);
}
