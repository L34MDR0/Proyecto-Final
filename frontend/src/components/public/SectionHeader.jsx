export default function SectionHeader({ label, title, text }) {
  return (
    <div className="section-header">
      <div>
        <span className="section-label">{label}</span>
        <h2>{title}</h2>
      </div>
      {text && <p>{text}</p>}
    </div>
  );
}
