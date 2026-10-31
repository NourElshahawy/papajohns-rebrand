import "./ScrollArrows.css";

/**
 * أسهم الشريط الأفقي (‹ ›) — بتظهر بس لو فيه محتوى في الاتجاه ده (scroller.edges).
 * scroller = useHorizontalScroller(). الشريط نفسه (children) ياخد className="scroll-arrows__track"
 * عشان الفيد على الأطراف و"سحب بالماوس".
 * arrowsTop = مكان الأسهم رأسيًا (افتراضي نص الشريط).
 */
export default function ScrollArrows({ scroller, prevLabel, nextLabel, arrowsTop, className = "", children }) {
  const { edges, isRtl, page } = scroller;
  return (
    <div className={`scroll-arrows ${className}`} style={arrowsTop ? { "--arrows-top": arrowsTop } : undefined}>
      {edges.start && (
        <button type="button" className="scroll-arrows__btn scroll-arrows__btn--start" onClick={() => page(-1)} aria-label={prevLabel}>
          <span aria-hidden>{isRtl ? "›" : "‹"}</span>
        </button>
      )}
      {children}
      {edges.end && (
        <button type="button" className="scroll-arrows__btn scroll-arrows__btn--end" onClick={() => page(1)} aria-label={nextLabel}>
          <span aria-hidden>{isRtl ? "‹" : "›"}</span>
        </button>
      )}
    </div>
  );
}
