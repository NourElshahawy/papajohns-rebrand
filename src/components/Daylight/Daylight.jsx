import "./Daylight.css";

/**
 * الإضاءة حسب وقت اليوم (useDaylight → <html data-daylight>). طبقات ثابتة، كل واحدة بتظهر في وضعها (opacity 1.2s):
 *   morning / evening / lamp — فوق الرخامة وتحت المحتوى (z −1، بعد body::before)
 *   night — كحلي خفيف فوق كل حاجة (multiply)
 * مفيش state هنا — الـCSS بيقرا data-daylight.
 */
export default function Daylight() {
  return (
    <>
      <div className="daylight daylight--morning" aria-hidden />
      <div className="daylight daylight--evening" aria-hidden />
      <div className="daylight daylight--lamp" aria-hidden />
      <div className="daylight daylight--night" aria-hidden />
    </>
  );
}
