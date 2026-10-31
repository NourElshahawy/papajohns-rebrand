import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";

/**
 * Focus trap للـdialogs (Lightbox، فروع المنطقة، منيو الموبايل) — REVIEW G2–G4:
 *   - وهو active: الفوكس بيروح لأول عنصر (أو initialFocus) جوه ref، وTab/Shift+Tab بيلفّوا جوّاه
 *   - Esc → onEscape
 *   - لما يتقفل: الفوكس بيرجع للعنصر اللي فتحه (opener)
 */
export function useFocusTrap(ref, { active = true, onEscape, initialFocus } = {}) {
  const escRef = useRef(onEscape);
  useEffect(() => {
    escRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return undefined;
    const opener = document.activeElement;
    const items = () => [...(ref.current?.querySelectorAll(FOCUSABLE) ?? [])].filter(visible);

    // العنصر ممكن يكون لسه بيظهر (transition على visibility زي منيو الموبايل) — بنحاول كام frame لحد ما يقبل الفوكس
    let tries = 0;
    let raf = 0;
    const focusFirst = () => {
      const first = (initialFocus && ref.current?.querySelector(initialFocus)) || items()[0];
      first?.focus({ preventScroll: true });
      if (first && document.activeElement !== first && ++tries < 20) raf = requestAnimationFrame(focusFirst);
    };
    focusFirst();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        escRef.current?.();
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const i = list.indexOf(document.activeElement);
      const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i === list.length - 1 || i === -1 ? 0 : i + 1;
      e.preventDefault();
      list[next].focus();
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey, true);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [active, ref, initialFocus]);
}
