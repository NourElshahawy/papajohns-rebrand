import "./StackPage.css";

/**
 * قسم على الترابيزة: مساحة شفافة بارتفاع الشاشة فوق الرخامة الثابتة.
 * data-page = واحدة من محطات useSectionPager.
 */
export default function StackPage({ id, labelledBy, className = "", children }) {
  return (
    <section id={id} data-page aria-labelledby={labelledBy} className={`stack-page ${className}`}>
      {children}
    </section>
  );
}
