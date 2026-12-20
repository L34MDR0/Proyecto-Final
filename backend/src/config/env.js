import 'dotenv/config';

const requeridas = ['DATABASE_URL', 'JWT_SECRET'];
for (const nombre of requeridas) {
  if (!process.env[nombre]) {
    console.error(`Falta la variable de entorno ${nombre}. Copia .env.example a .env y complétalo.`);
    process.exit(1);
  }
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  // Se aceptan varios orígenes separados por coma (ej. local y Vercel)
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim()).filter(Boolean),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  isProd: process.env.NODE_ENV === 'production',
};
