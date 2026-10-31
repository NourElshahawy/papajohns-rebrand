import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/base.css";
import App from "./App";

const SHELL_WAIT_MS = 1200;

/**
 * index.html فيه العجينة (LCP) جاهزة قبل الـJS (REVIEW-2 #7). React بيستبدلها بعد ما المتصفح يسجّلها LCP —
 * لو شالها قبل كده، عجينة React (نفس المقاس) بتبقى هي الـLCP وبتستنى الـbundle كله.
 * عمليًا الانتظار ده شوية frames (الصورة preload)، و1.2 ثانية بالكتير. Safari (مافيهوش LCP) مابيستناش.
 */
function shellPainted() {
  const dough = document.querySelector("#root .pizza__dough");
  if (!dough || typeof PerformanceObserver === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    let observer = null;
    let timer = 0;
    const done = () => {
      observer?.disconnect();
      clearTimeout(timer);
      resolve();
    };
    try {
      observer = new PerformanceObserver((list) => {
        if (list.getEntries().some((e) => e.element === dough)) done();
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      resolve();
      return;
    }
    timer = setTimeout(done, SHELL_WAIT_MS);
  });
}

shellPainted().then(() => {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
