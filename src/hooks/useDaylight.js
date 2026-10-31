import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * إضاءة حسب الساعة: morning (6–11) / day (11–17) / evening (17–21) / night (21–6).
 * بيتحسب من ساعة الجهاز كل 10 دقايق وبيتحط على <html data-daylight> — Daylight.css بيرسم الإضاءة.
 * زرار "جرّب الإضاءة" في الفوتر بيلف على الأوضاع يدوي (للعرض) والاختيار بيتحفظ للـsession؛ "تلقائي" = الساعة.
 */
export const DAYLIGHT_MODES = ["morning", "day", "evening", "night"];
const CYCLE = [null, ...DAYLIGHT_MODES]; // null = تلقائي
const RECHECK_MS = 10 * 60 * 1000;
const STORAGE_KEY = "pj-daylight";

export function daylightAt(hour) {
  if (hour >= 6 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

function readOverride() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return DAYLIGHT_MODES.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

/** بيتنادى مرة واحدة (App) — الباقي بياخده من DaylightContext */
export function useDaylight() {
  const [clock, setClock] = useState(() => daylightAt(new Date().getHours()));
  const [override, setOverride] = useState(readOverride);

  useEffect(() => {
    const id = setInterval(() => setClock(daylightAt(new Date().getHours())), RECHECK_MS);
    return () => clearInterval(id);
  }, []);

  const mode = override ?? clock;
  useEffect(() => {
    document.documentElement.dataset.daylight = mode;
  }, [mode]);

  const cycle = useCallback(() => {
    setOverride((o) => {
      const next = CYCLE[(CYCLE.indexOf(o) + 1) % CYCLE.length];
      try {
        if (next) sessionStorage.setItem(STORAGE_KEY, next);
        else sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* storage مقفول — الاختيار بيفضل لحد الـreload */
      }
      return next;
    });
  }, []);

  return { mode, override, cycle };
}

export const DaylightContext = createContext({ mode: "day", override: null, cycle: () => {} });

export const useDaylightControl = () => useContext(DaylightContext);
