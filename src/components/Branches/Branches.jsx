import { useLang } from "../../i18n/LangContext";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import { Suspense, lazy } from "react";
import { loadBranchesMap } from "../../lib/lazyChunks";
import "./Branches.css";

const BranchesMap = lazy(loadBranchesMap);

/**
 * الفروع — "خريطة الفوطة" (BranchesMap) بالمناطق من src/data/branches.js.
 * آخر صفحة: children (الفوتر) بيتحط جواها عشان مايبقاش صفحة لوحده.
 */
export default function Branches({ children }) {
  const { t } = useLang();
  return (
    <StackPage id="branches" className="branches" labelledBy="branches-title">
      <div className="container">
        <SectionHeading id="branches-title" title={t("branches.title")} subtitle={t("branches.subtitle")} />
        <Suspense fallback={<div className="branches__map-placeholder" aria-hidden />}>
          <BranchesMap />
        </Suspense>
      </div>
      {children}
    </StackPage>
  );
}
