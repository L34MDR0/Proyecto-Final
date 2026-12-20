import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { asyncHandler as h } from './utils/http.js';
import { paginaInicio, indiceApi } from './controllers/inicio.controller.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: '1mb' }));

// Página de inicio del backend y del índice de la API
app.get('/', h(paginaInicio));
app.get('/api', h(indiceApi));

app.use('/api', routes);

// Siempre al final: rutas inexistentes y manejo centralizado de errores
app.use(notFound);
app.use(errorHandler);

export default app;
