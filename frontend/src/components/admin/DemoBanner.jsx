export default function DemoBanner({ show }) {
  if (!show) return null;
  return (
    <div className="demo-banner" role="status">
      La API no está disponible: se muestran datos de ejemplo. Inicia el backend para trabajar con datos reales.
    </div>
  );
}
