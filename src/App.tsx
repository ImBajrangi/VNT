import React, { useCallback, useState } from 'react';
import { StoreProvider } from './store/StoreContext';
import { LogoOpening } from './components/LogoOpening';
import { FloatingNav } from './components/FloatingNav';
import { HeroSection } from './components/HeroSection';
import { SixMoodsSection } from './components/SixMoodsSection';
import { TryTheLookSection } from './components/TryTheLookSection';
import { EndlessSareeSection } from './components/EndlessSareeSection';
import { AllSareesSection } from './components/AllSareesSection';
import { TheRackSection } from './components/TheRackSection';
import { SilkInMotionSection } from './components/SilkInMotionSection';
import { BridalSection } from './components/BridalSection';
import { TheLoomSection } from './components/TheLoomSection';
import { CartoLocationSection } from './components/CartoLocationSection';
import { FooterSection } from './components/FooterSection';
import { TextRibbon } from './components/TextRibbon';
import { CartWishlistDrawers } from './components/CartWishlistDrawers';

export const App: React.FC = () => {
  const [openingDone, setOpeningDone] = useState(false);

  const handleComplete = useCallback(() => {
    setOpeningDone(true);
  }, []);

  return (
    <StoreProvider>
      {!openingDone && <LogoOpening onComplete={handleComplete} />}
      <FloatingNav />
      <main className="page-shell">
        <HeroSection />
        <SixMoodsSection />
        <TryTheLookSection />
        <EndlessSareeSection />
        <AllSareesSection />
        <TheRackSection />
        <SilkInMotionSection />
        <BridalSection />
        <TheLoomSection />
        <CartoLocationSection />
      </main>
      <FooterSection />
      <TextRibbon />
      <CartWishlistDrawers />
    </StoreProvider>
  );
};

export default App;
