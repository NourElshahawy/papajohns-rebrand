import { useLang } from "../../i18n/LangContext";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import BranchesMap from "../BranchesMap/BranchesMap";
import "./Branches.css";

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
        <BranchesMap />
      </div>
      {children}
    </StackPage>
  );
}
