import { createContext, useContext } from "react";

/**
 * آخر منطقة اختارها المستخدم على الفوطة (BranchesMap) — رحلة التوصيل بتكتب اسمها على البيت.
 * App ماسك الـstate ({ areaId, setAreaId }) والـProvider.
 */
export const SelectedAreaContext = createContext({ areaId: null, setAreaId: () => {} });

export const useSelectedArea = () => useContext(SelectedAreaContext);
