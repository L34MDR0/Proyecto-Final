// Datos del negocio usados en todo el sitio (un solo lugar para editarlos)
export const NEGOCIO = {
  nombre: 'Motor Centro Pichari',
  direccion: 'La Pampa - Km 109',
  region: 'Madre de Dios, Perú',
  // Los dos números de atención por WhatsApp (formato internacional sin "+")
  whatsapp: [
    { numero: '51925424372', texto: '925 424 372' },
    { numero: '51981018304', texto: '981 018 304' },
  ],
};

export const waLink = (mensaje = '', i = 0) => {
  const base = `https://wa.me/${NEGOCIO.whatsapp[i].numero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
};

export const soles = (n) =>
  n === null || n === undefined
    ? 'Precio a consultar'
    : `S/ ${Number(n).toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
