import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { crustById, crusts } from "../../data/crusts";
import { SIZES } from "../../data/priceTiers";
import { contact, logoByLang } from "../../data/contact";
import { MAX_NAME } from "../../lib/share";
import { whatsappOrderUrl } from "../../lib/whatsappOrder";
import AnimatedNumber from "../AnimatedNumber/AnimatedNumber";
import "./OrderCard.css";

/** وقت خروج المكونات من على البيتزا بعد "ابدأ من جديد" (شوف Pizza clearDelay) */
const CLEAR_LINES_DELAY = 0.6;

/** الساعة على الإيصال — بتتحدّث كل نص دقيقة */
function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/**
 * ارتفاع البنود من الـlayout (offsetHeight) مش scrollHeight: البنود بتتحرك بـtransform (layout animation)
 * لما الإيصال يتسنتر من جديد، وده بيكبّر scrollHeight لحظيًا
 */
const linesHeight = (el) => [...el.children].reduce((h, li) => h + li.offsetHeight, 0);

/** فيه بنود تحت الجزء الظاهر من القائمة؟ (للفيد اللي تحت) */
function useHasMore(ref, deps) {
  const [hasMore, setHasMore] = useState(false);
  const check = useCallback(() => {
    const el = ref.current;
    if (el) setHasMore(linesHeight(el) - el.scrollTop - el.clientHeight > 2);
  }, [ref]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [check, ...deps]);
  return [hasMore, check];
}

const SWIPE_PX = 30;

/** "ابعت بيتزاك لصاحبك": navigator.share على الموبايل، وغير كده (أو لو اترفض) wa.me */
function sharePizza(e, { text, waHref }) {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (!navigator.share || !coarse) return; // اللينك نفسه (wa.me) بيكمّل
  e.preventDefault();
  navigator.share({ text }).catch((err) => {
    if (err?.name !== "AbortError") window.open(waHref, "_blank", "noopener");
  });
}

/**
 * الطلب كإيصال مطبوع — عمود flex واحد ومفيش حاجة فوق حاجة:
 *   [الورقة: هيدر → (مكان الختم) → بيانات الطلب → البنود] → الإجمالي → باركود → [الأكشن: الاسم → قطّعها/done → الزرار].
 * الأكشن ثابت تحت ودايمًا ظاهر؛ الورقة هي اللي بتصغر (والقائمة بس اللي بتعمل scroll، بفيد تحت).
 * baking/done: ختم أحمر "في الفرن" / "في الطريق" في مكان محجوز بين الهيدر والبيانات، ولو الإيصال
 * مش واخد كفاية (القائمة بقت بتعمل scroll) الختم بيروح فوق الباركود — بيتحسب مرة واحدة لكل مرحلة.
 * على الموبايل بيبقى bottom sheet: شريط 64px (الإجمالي + الزرار) — الضغط عليه أو سحب المقبض لفوق
 * بيفتحه لـ70dvh، وسحب المقبض لتحت بيقفله. على الديسكتوب الشريط display: contents.
 */
export default function OrderCard({
  phase,
  size,
  crust,
  totals,
  generation,
  orderId,
  canOrder,
  cuts = 0,
  canCut = false,
  onCut,
  onFinishSlicing,
  presetBusy = false,
  onFinishPreset,
  onSize,
  onCrust,
  onRemove,
  onClear,
  onPlaceOrder,
  onReset,
  name = "",
  onName,
  shareLink = "",
  againLabel,
  locked = false,
}) {
  const { t, lang } = useLang();
  const now = useNow();
  const [expanded, setExpanded] = useState(false);
  const linesRef = useRef(null);
  const swipeStart = useRef(null);
  const [hasMore, checkMore] = useHasMore(linesRef, [totals.lines.length, phase, expanded]);
  const editable = phase === "building";
  const availableCrusts = crusts.filter((c) => c.sizes.includes(size));
  const sizeName = SIZES.find((s) => s.id === size)?.name[lang];
  // أرقام لاتيني زي الإجمالي والأسعار (REVIEW D1)
  const dateText = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(now);
  const STAMPS = { baking: "builder.stampBaking", slicing: "builder.stampReady", done: "builder.onItsWay" };
  const stamp = STAMPS[phase] ? t(STAMPS[phase]) : null;
  const slicing = phase === "slicing";

  // مكان الختم: "slot" (بين الهيدر والبيانات) أو "barcode" — مرة لكل مرحلة
  const [stampPlace, setStampPlace] = useState({ phase: null, at: "slot" });
  const stampAt = stampPlace.phase === phase ? stampPlace.at : "slot";
  useLayoutEffect(() => {
    if (!stamp) return undefined;
    const id = requestAnimationFrame(() => {
      const el = linesRef.current;
      const overflowing = Boolean(el && el.clientHeight > 0 && linesHeight(el) > el.clientHeight + 2);
      setStampPlace({ phase, at: overflowing ? "barcode" : "slot" });
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const stampEl = (variant) =>
    stamp && (
      <m.p
        key={`${phase}-${variant}`}
        className={`order-card__stamp order-card__stamp--${variant}`}
        role={variant === "peek" ? undefined : "status"}
        aria-hidden={variant === "peek" ? true : undefined}
        initial={{ opacity: 0, scale: 1.6, rotate: -8 }}
        animate={{ opacity: 0.85, scale: 1, rotate: -8 }}
        transition={{ type: "spring", stiffness: 320, damping: 16, delay: phase === "done" ? 2.4 : 0.3 }}
      >
        {stamp}
      </m.p>
    );

  return (
    <div className={`order-card order-card--${phase} ${expanded ? "is-expanded" : ""}`}>
      <button
        type="button"
        className="order-card__handle"
        aria-expanded={expanded}
        aria-controls="order-card-body"
        aria-label={t("builder.details")}
        onClick={() => {
          // بعد سحب واضح الـclick مالوش لازمة
          if (swipeStart.current?.done) {
            swipeStart.current = null;
            return;
          }
          setExpanded((v) => !v);
        }}
        onPointerDown={(e) => {
          swipeStart.current = { y: e.clientY, done: false };
        }}
        onPointerUp={(e) => {
          const s = swipeStart.current;
          if (!s) return;
          const dy = e.clientY - s.y;
          if (Math.abs(dy) > SWIPE_PX) {
            setExpanded(dy < 0);
            s.done = true;
          }
        }}
      >
        <span className="order-card__grip" aria-hidden />
      </button>

      <div id="order-card-body" className="order-card__body">
        <div className="order-card__head">
          <span className="order-card__logo">
            <img src={logoByLang[lang]} alt="" width="209" height="88" />
          </span>
          <p className="order-card__brand">{t("brand")}</p>
        </div>

        {stamp && stampAt === "slot" && <div className="order-card__stamp-slot">{stampEl("slot")}</div>}

        <hr className="order-card__rule" />

        <dl className="order-card__meta">
          <dt>{t("builder.orderType")}</dt>
          <dd className={`order-card__meta-name ${name ? "order-card__pizza-name" : ""}`}>{name || t("builder.yourPizza")}</dd>

          <dt>{t("builder.date")}</dt>
          <dd className="order-card__meta-date">
            <time dateTime={now.toISOString()}>{dateText}</time>
          </dd>

          <dt id="order-size-label">{t("builder.size")}</dt>
          <dd className="order-card__meta-size">
            {editable ? (
              <span className="order-card__sizes" role="group" aria-labelledby="order-size-label">
                {SIZES.filter((s) => s.id !== "family").map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={size === s.id}
                    className={`order-card__size ${size === s.id ? "is-active" : ""}`}
                    disabled={presetBusy}
                    onClick={() => onSize(s.id)}
                  >
                    {s.name[lang]}
                  </button>
                ))}
              </span>
            ) : (
              sizeName
            )}
          </dd>

          <dt>
            <label htmlFor="order-crust">{t("builder.crust")}</label>
          </dt>
          <dd className="order-card__meta-crust">
            {editable ? (
              <select
                id="order-crust"
                className="order-card__select"
                value={crust}
                disabled={presetBusy}
                onChange={(e) => onCrust(e.target.value)}
              >
                {availableCrusts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name[lang]}
                  </option>
                ))}
              </select>
            ) : (
              crustById[crust]?.name[lang]
            )}
          </dd>
        </dl>

        <hr className="order-card__rule" />

        {editable && totals.lines.length > 0 && (
          <div className="order-card__items-head">
            <button type="button" className="order-card__clear" onClick={onClear}>
              {t("builder.startOver")}
            </button>
          </div>
        )}

        <ul
          ref={linesRef}
          className={`order-card__lines ${hasMore ? "has-more" : ""}`}
          onScroll={checkMore}
        >
          {totals.hasBase && (
            <li className="order-card__line order-card__line--base">
              <span className="order-card__name">
                {t("builder.base")}
                <small>{totals.pizza.name[lang]}</small>
              </span>
              <span className="order-card__qual" />
              <span className="order-card__price">{totals.basePrice}</span>
            </li>
          )}
          <AnimatePresence initial={false} custom={{ generation, empty: totals.lines.length === 0 }}>
            {totals.lines.map((l) => (
              <m.li
                key={`${generation}-${l.id}`}
                layout="position"
                className="order-card__line"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                variants={{
                  // "ابدأ من جديد": البنود بتستنى المكونات تطير من على العجينة الأول
                  exit: (c) =>
                    c && c.empty && c.generation !== generation
                      ? { opacity: 0, transition: { delay: CLEAR_LINES_DELAY, duration: 0.15 } }
                      : { opacity: 0, transition: { duration: 0.15 } },
                }}
                exit="exit"
                transition={{ duration: 0.2 }}
              >
                <span className="order-card__name">{l.topping.name[lang]}</span>
                <span className="order-card__qual">
                  {l.isFree && <em className="order-card__free">{t("builder.free")}</em>}
                  {editable && (
                    <button
                      type="button"
                      className="order-card__remove"
                      onClick={() => onRemove(l.id)}
                      aria-label={`${t("builder.remove")} ${l.topping.name[lang]}`}
                    >
                      ×
                    </button>
                  )}
                </span>
                <span className="order-card__price">{l.price === 0 ? "—" : `+${l.price}`}</span>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div className="order-card__barcode-wrap">
        <div className="order-card__barcode" aria-hidden />
        {stamp && stampAt === "barcode" && stampEl("barcode")}
      </div>

      {/* "سمّي بيتزاك (اختياري)": في الأكشن اللي تحت — فوق "عبّيها في العلبة" / فوق صف المشاركة.
          مش مطلوب؛ Enter = عبّيها (لو فيه قطع) — وفي done بيأكّد الاسم بس (مش "اطلب تاني" اللي بيمسح الطلب) */}
      {(slicing || phase === "done") && (
        <label className="order-card__naming">
          <span className="order-card__naming-label">{t("share.nameOptional")}</span>
          <input
            className="order-card__name-input"
            type="text"
            value={name}
            maxLength={MAX_NAME}
            placeholder={t("share.namePlaceholder")}
            enterKeyHint="done"
            autoComplete="off"
            readOnly={locked}
            onChange={(e) => onName?.(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              if (slicing && cuts > 0 && !locked) onFinishSlicing();
              else e.currentTarget.blur();
            }}
          />
        </label>
      )}

      {/* "قطّعها بنفسك": عبّيها من أول قطع، وتخطي قبل أي قطع */}
      {slicing && (
        <div className="order-card__slicing">
          <p className="order-card__slices" role="status">
            {cuts === 1 ? t("builder.slicesTwo") : cuts ? t("builder.slices").replace("{n}", cuts * 2) : null}
          </p>
          {cuts > 0 && canCut && (
            <button type="button" className="btn btn--ghost order-card__slice-btn" onClick={onFinishSlicing}>
              {t("builder.boxIt")}
            </button>
          )}
          {!cuts && (
            <button type="button" className="order-card__skip" onClick={onFinishSlicing}>
              {t("builder.skip")}
            </button>
          )}
        </div>
      )}

      {phase === "done" && (
        <div className="order-card__done">
          {/* "ابعت بيتزاك": اللينك بيعيد عمل البيتزا عند صاحبك */}
          {shareLink && <ShareRow t={t} name={name} url={shareLink} />}
          {/* الطلب هنا تجريبي — الطلب الحقيقي بالتليفون أو واتساب بالتفاصيل جاهزة (REVIEW J1) */}
          <div className="order-card__real">
            <p className="order-card__real-title">{t("builder.realOrderTitle")}</p>
            <div className="order-card__real-actions">
              <a className="btn btn--primary order-card__real-btn" href={`tel:${contact.hotline}`}>
                {t("builder.callToOrder").replace("{n}", contact.hotline)}
              </a>
              <a
                className="btn order-card__real-btn order-card__real-btn--wa"
                href={whatsappOrderUrl({ t, lang, totals, size, crust })}
                target="_blank"
                rel="noreferrer"
              >
                {t("builder.whatsappOrder")}
              </a>
            </div>
          </div>
          <p className="order-card__arriving">
            {t("builder.demoOrder")} {t("builder.orderNumber")}{" "}
            <span className="order-card__num" dir="ltr">
              #{orderId}
            </span>{" "}
            · {t("builder.arriving")}
          </p>
        </div>
      )}

      {/* موبايل: الشريط اللي تحت (الضغط عليه برّه الزرار بيفتح/يقفل التفاصيل). ديسكتوب: display: contents */}
      <div
        className="order-card__bar"
        onClick={(e) => {
          if (!e.target.closest("button")) setExpanded((v) => !v);
        }}
      >
        <div className="order-card__total">
          <span>{t("builder.total")}</span>
          <strong>
            <AnimatedNumber value={totals.total} /> <small>{t("common.egp")}</small>
          </strong>
          {/* الموبايل والـsheet مقفول: سطر "طلب تجريبي —" مستخبي — البادج ده بيوضح إن الطلب تجريبي */}
          {phase === "done" && <em className="order-card__demo-badge">{t("builder.demoBadge")}</em>}
        </div>

        {editable && (
          // وصفة لسه بتنزل: الزرار شكله مقفول، والضغطة بتخلّص الوصفة على طول (REVIEW B2)
          <button
            type="button"
            className={`btn btn--primary order-card__cta ${presetBusy ? "is-busy" : ""} ${!canOrder && !presetBusy ? "order-card__cta--hint" : ""}`}
            disabled={!canOrder && !presetBusy}
            aria-disabled={presetBusy || undefined}
            onClick={presetBusy ? onFinishPreset : onPlaceOrder}
          >
            {presetBusy ? t("builder.presetBusy") : canOrder ? t("builder.placeOrder") : t("builder.needSauce")}
          </button>
        )}
        {slicing &&
          (canCut ? (
            <button type="button" className="btn btn--primary order-card__cta" onClick={onCut}>
              {t("builder.cut")}
            </button>
          ) : (
            <button type="button" className="btn btn--primary order-card__cta" onClick={onFinishSlicing}>
              {t("builder.boxIt")}
            </button>
          ))}
        {phase === "done" && (
          <m.button
            type="button"
            className="btn btn--ghost order-card__cta"
            onClick={onReset}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4 }}
          >
            {againLabel ?? t("builder.orderAgain")}
          </m.button>
        )}
      </div>

      {/* موبايل والـsheet مقفول: الختم فوق الشريط */}
      {stampEl("peek")}
    </div>
  );
}

/** صف المشاركة: واتساب (أو share sheet) + نسخ اللينك مع "اتنسخ ✓" */
function ShareRow({ t, name, url }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);
  const text = t("share.message").replace("{name}", name || t("share.defaultName")).replace("{url}", url);
  const waHref = `https://wa.me/?text=${encodeURIComponent(text)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* clipboard مقفول (http / صلاحيات) — مفيش toast */
    }
  };
  return (
    <div className="order-card__share">
      <a
        className="btn order-card__share-btn order-card__share-btn--wa"
        href={waHref}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => sharePizza(e, { text, waHref })}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.54-3.7 8.24-8.24 8.24Z"
          />
        </svg>
        {t("share.sendFriend")}
      </a>
      <button type="button" className="btn btn--ghost order-card__share-btn" onClick={copy}>
        {t("share.copyLink")}
      </button>
      <span className={`order-card__toast ${copied ? "is-shown" : ""}`} role="status">
        {copied ? t("share.copied") : ""}
      </span>
    </div>
  );
}
