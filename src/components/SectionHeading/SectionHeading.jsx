import "./SectionHeading.css";

/** عنوان موحّد لأقسام الصفحة اللي تحت المشهد */
export default function SectionHeading({ id, title, subtitle }) {
  return (
    <div className="section-heading">
      <h2 className="section-heading__title" id={id}>
        {title}
      </h2>
      {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
    </div>
  );
}
