import "./CutterIcon.css";

/**
 * قطّاعة بيتزا: عجلة ستانلس بمحور + إيد حمرا مايلة 45°، بإطار أبيض زي الجوانتي.
 * نفس الشكل اللي في --cursor-cutter (tokens.css) — هنا SVG عشان يتحرك (CursorFollower والـsprite).
 * نقطة الشغل (حافة العجلة) = CUTTER_TIP في lib/slices.
 */
export default function CutterIcon({ size = 40, className = "" }) {
  return (
    <svg className={`cutter-icon ${className}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path className="cutter-icon__handle-outline" d="M22 26L40 8" />
      <path className="cutter-icon__handle" d="M22 26L40 8" />
      <circle className="cutter-icon__wheel" cx="18" cy="30" r="13" />
      <circle className="cutter-icon__ring" cx="18" cy="30" r="9.5" />
      <circle className="cutter-icon__hub" cx="18" cy="30" r="3.5" />
    </svg>
  );
}
