import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const server = app.listen(env.port, () => {
  console.log(`API Motorcentro Pichari escuchando en http://localhost:${env.port}/api`);
});

// Cierre ordenado: libera la conexión a PostgreSQL
const cerrar = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
