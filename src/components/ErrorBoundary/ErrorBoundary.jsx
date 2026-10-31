import { Component } from "react";
import { useLang } from "../../i18n/LangContext";
import "./ErrorBoundary.css";

/** الرسالة بدل الصفحة الفاضية — "حصلت مشكلة — اعمل بيتزاك من جديد" + زرار يعيد المشهد من الأول */
function Fallback({ onRetry }) {
  const { t } = useLang();
  return (
    <section className="error-boundary" role="alert">
      <p className="error-boundary__title">{t("common.crashed")}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        {t("common.crashRetry")}
      </button>
    </section>
  );
}

/**
 * أي خطأ وقت الـrender جوه المشهد (REVIEW-2 #2) مايفضّيش الموقع كله: بيظهر Fallback،
 * و"ابدأ من جديد" بيعمل remount للمشهد بـkey جديد (state نضيف).
 */
export default class ErrorBoundary extends Component {
  state = { failed: false, round: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("[ErrorBoundary]", error);
  }

  retry = () => this.setState((s) => ({ failed: false, round: s.round + 1 }));

  render() {
    if (this.state.failed) return <Fallback onRetry={this.retry} />;
    return <div key={this.state.round} className="error-boundary__content">{this.props.children}</div>;
  }
}
