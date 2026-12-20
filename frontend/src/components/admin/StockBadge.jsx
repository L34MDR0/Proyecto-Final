export default function StockBadge({ stock, stockMinimo }) {
  if (stock <= 0) return <span className="badge danger">Agotado</span>;
  if (stock <= stockMinimo) return <span className="badge warn">Stock bajo</span>;
  return <span className="badge ok">Disponible</span>;
}
