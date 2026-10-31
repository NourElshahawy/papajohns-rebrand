import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { LangProvider } from "./i18n/LangContext";
import Header from "./components/Header/Header";
import Scene from "./components/Scene/Scene";
import Offers from "./components/Offers/Offers";
import MenuSection from "./components/MenuSection/MenuSection";
import Quality from "./components/Quality/Quality";
import Branches from "./components/Branches/Branches";
import Footer from "./components/Footer/Footer";
import Daylight from "./components/Daylight/Daylight";
import { useSectionPager } from "./hooks/useSectionPager";
import { DaylightContext, useDaylight } from "./hooks/useDaylight";
import { SelectedAreaContext } from "./hooks/useSelectedArea";

/**
 * صفحة واحدة طويلة: الهيدر على شريط الخلفية، المشهد (hero + الـbuilder، وبعد الطلب رحلة التوصيل)،
 * وبعدين العروض والمنيو والجودة والفروع فوق الرخامة الثابتة. الإضاءة حسب الساعة فوق الكل.
 * اللغة من ?lang= أو localStorage جوه LangProvider — مفيش router.
 */
export default function App() {
  useSectionPager();
  const daylight = useDaylight();
  // المنطقة اللي اتختارت على الفوطة → البيت في آخر رحلة التوصيل
  const [areaId, setAreaId] = useState(null);
  const area = useMemo(() => ({ areaId, setAreaId }), [areaId]);

  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <DaylightContext.Provider value={daylight}>
          <SelectedAreaContext.Provider value={area}>
            <Header />
            <main>
              <Scene />
              <Offers />
              <MenuSection />
              <Quality />
              <Branches>
                <Footer />
              </Branches>
            </main>
            <Daylight />
          </SelectedAreaContext.Provider>
        </DaylightContext.Provider>
      </MotionConfig>
    </LangProvider>
  );
}
