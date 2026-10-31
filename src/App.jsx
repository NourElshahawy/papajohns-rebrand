import { useEffect, useMemo, useState } from "react";
import { LazyMotion, MotionConfig } from "framer-motion";
import { LangProvider } from "./i18n/LangContext";
import Header from "./components/Header/Header";
import Scene from "./components/Scene/Scene";
import Offers from "./components/Offers/Offers";
import MenuSection from "./components/MenuSection/MenuSection";
import Quality from "./components/Quality/Quality";
import Branches from "./components/Branches/Branches";
import Footer from "./components/Footer/Footer";
import Daylight from "./components/Daylight/Daylight";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import { useSectionPager } from "./hooks/useSectionPager";
import { DaylightContext, useDaylight } from "./hooks/useDaylight";
import { SelectedAreaContext } from "./hooks/useSelectedArea";
import { prefetchWhenIdle } from "./lib/lazyChunks";

/** features الحركة بتتحمّل بعد أول رسمة (REVIEW-2 #11) — الـm.* بيرسم الـinitial/animate كـstyle لحد ما توصل */
const loadMotionFeatures = () => import("./lib/motionFeatures").then((r) => r.default);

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
  useEffect(prefetchWhenIdle, []);

  return (
    <LangProvider>
      <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <DaylightContext.Provider value={daylight}>
          <SelectedAreaContext.Provider value={area}>
            <Header />
            <main>
              <ErrorBoundary>
                <Scene />
              </ErrorBoundary>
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
      </LazyMotion>
    </LangProvider>
  );
}
