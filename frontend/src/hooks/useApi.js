import { useEffect, useState, useCallback } from 'react';
import { api, ApiError } from '../services/api.js';

/**
 * Carga datos de la API. Si el servidor no responde y se indica `fallback`,
 * usa los datos de ejemplo para que el prototipo siga funcionando.
 * Si el servidor sí responde con un error (403 sin permiso, 404…), se muestra ese error:
 * nunca se reemplaza por datos de ejemplo.
 */
const servidorCaido = (err) => !(err instanceof ApiError) || err.status >= 500;
export function useApi(path, params, fallback) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demo, setDemo] = useState(false);
  const key = JSON.stringify(params || {});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(path, params);
      setData(res.data);
      setMeta(res.meta || null);
      setDemo(false);
    } catch (err) {
      if (fallback !== undefined && servidorCaido(err)) {
        setData(typeof fallback === 'function' ? fallback(params) : fallback);
        setDemo(true);
      } else {
        setError(err);
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, meta, loading, error, demo, reload: load };
}
