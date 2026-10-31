import { MotionConfig } from "framer-motion";
import { LangProvider } from "./i18n/LangContext";
import Header from "./components/Header/Header";
import Scene from "./components/Scene/Scene";
import Offers from "./components/Offers/Offers";
import MenuSection from "./components/MenuSection/MenuSection";
import Quality from "./components/Quality/Quality";
import Branches from "./components/Branches/Branches";
import Footer from "./components/Footer/Footer";
import { useSectionPager } from "./hooks/useSectionPager";

/**
 * صفحة واحدة طويلة: الهيدر على شريط الخلفية، المشهد (hero + الـbuilder)،
 * وبعدين العروض والمنيو والجودة والفروع فوق الرخامة الثابتة.
 * اللغة من ?lang= أو localStorage جوه LangProvider — مفيش router.
 */
export default function App() {
  useSectionPager();

  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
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
      </MotionConfig>
    </LangProvider>
  );
}
