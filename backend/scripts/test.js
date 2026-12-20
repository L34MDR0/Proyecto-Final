// Ejecuta las pruebas automáticas sobre una base de datos aparte (motorcentro_test),
// para no modificar los datos reales. Nada se borra:
//   1) aplica las migraciones pendientes   2) carga el seed (no duplica)   3) corre node --test
// Cada prueba crea sus propios datos con códigos únicos, así se puede repetir sin limpiar.
import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL en backend/.env');
  process.exit(1);
}

// Misma conexión que .env, pero con la base de datos de pruebas
const url = new URL(process.env.DATABASE_URL);
url.pathname = '/motorcentro_test';
const env = { ...process.env, DATABASE_URL: url.toString(), NODE_ENV: 'test' };

const ejecutar = (comando, args) => {
  const r = spawnSync(comando, args, { env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

console.log('Preparando la base de datos de pruebas (motorcentro_test)...');
ejecutar('npx', ['prisma', 'migrate', 'deploy']);
ejecutar('npx', ['prisma', 'db', 'seed']);

console.log('\nEjecutando pruebas...\n');
const archivos = readdirSync('tests').filter((f) => f.endsWith('.test.js')).map((f) => `tests/${f}`);
ejecutar('node', ['--test', '--test-reporter=spec', ...archivos]);
