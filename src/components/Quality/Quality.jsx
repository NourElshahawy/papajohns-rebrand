import { useLang } from "../../i18n/LangContext";
import { strings } from "../../i18n/strings";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import { responsive } from "../../lib/img";
import "./Quality.css";

/** الجودة — صورة (placeholder: البيتزا المستوية) + 3 سطور */
export default function Quality() {
  const { t } = useLang();
  return (
    <StackPage id="quality" className="quality" labelledBy="quality-title">
      <div className="container">
        <SectionHeading id="quality-title" title={t("quality.title")} subtitle={t("tagline")} />
        <div className="quality__block">
          <div className="quality__media">
            <img
              {...responsive("/pizza/dough-baked", "(max-width: 760px) 240px, 360px")}
              alt={t("quality.imageAlt")}
              loading="lazy"
              decoding="async"
            />
          </div>
          <ol className="quality__lines">
            {strings.quality.lines.map((line, i) => (
              <li key={i} className="quality__line">
                <span className="quality__num" aria-hidden>
                  {i + 1}
                </span>
                <p>{t(line)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </StackPage>
  );
}
