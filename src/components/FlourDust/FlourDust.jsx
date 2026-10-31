import "./FlourDust.css";

/**
 * غبار دقيق خفيف فوق العجينة في شاشة البداية — نقط CSS بس.
 * القيم ثابتة (مش Math.random) عشان الشكل مايتغيرش كل render.
 * x/y نسبة من مساحة العجينة، dx/dy المسافة اللي بتطيرها، dur/delay بالثواني.
 */
const DOTS = [
  { x: 22, y: 30, s: 3, dx: 18, dy: -26, dur: 7.2, delay: 0.3, o: 0.8 },
  { x: 64, y: 18, s: 2, dx: -12, dy: -20, dur: 8.4, delay: 2.1, o: 0.7 },
  { x: 78, y: 46, s: 4, dx: 10, dy: -30, dur: 6.6, delay: 1.2, o: 0.6 },
  { x: 40, y: 62, s: 2, dx: -16, dy: -24, dur: 8.9, delay: 3.4, o: 0.8 },
  { x: 55, y: 40, s: 3, dx: 14, dy: -18, dur: 7.7, delay: 0.9, o: 0.7 },
  { x: 30, y: 78, s: 2, dx: 20, dy: -28, dur: 6.2, delay: 4.2, o: 0.6 },
  { x: 70, y: 72, s: 3, dx: -10, dy: -22, dur: 8.1, delay: 2.7, o: 0.8 },
  { x: 14, y: 52, s: 2, dx: 12, dy: -16, dur: 7.4, delay: 5.1, o: 0.7 },
  { x: 86, y: 28, s: 2, dx: -18, dy: -20, dur: 6.9, delay: 3.8, o: 0.6 },
  { x: 48, y: 22, s: 4, dx: 8, dy: -26, dur: 8.6, delay: 1.7, o: 0.5 },
  { x: 36, y: 44, s: 2, dx: -14, dy: -30, dur: 7.9, delay: 6.0, o: 0.8 },
  { x: 60, y: 86, s: 3, dx: 16, dy: -24, dur: 6.4, delay: 4.7, o: 0.7 },
];

export default function FlourDust() {
  return (
    <div className="flour-dust" aria-hidden>
      {DOTS.map((d, i) => (
        <span
          key={i}
          className="flour-dust__dot"
          style={{
            insetInlineStart: `${d.x}%`,
            insetBlockStart: `${d.y}%`,
            width: d.s,
            height: d.s,
            "--dx": `${d.dx}px`,
            "--dy": `${d.dy}px`,
            "--o": d.o,
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
