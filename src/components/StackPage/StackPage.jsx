import "./StackPage.css";

/**
 * "صفحة" بتطلع فوق المشهد الثابت وقت الـscroll: ارتفاع الشاشة، حواف مدورة وظل لفوق.
 * data-page = واحدة من محطات useSectionPager.
 */
export default function StackPage({ id, labelledBy, className = "", children }) {
  return (
    <section id={id} data-page aria-labelledby={labelledBy} className={`stack-page ${className}`}>
      {children}
    </section>
  );
}
