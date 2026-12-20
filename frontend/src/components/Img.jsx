// Imagen con respaldo: si la foto aún no existe en /public/imagenes, muestra un marcador.
export default function Img({ src, alt, ...rest }) {
  return (
    <img
      src={src || '/imagenes/sin-imagen.svg'}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = '/imagenes/sin-imagen.svg';
      }}
      {...rest}
    />
  );
}
