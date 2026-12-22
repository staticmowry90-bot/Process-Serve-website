import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LiveCoverageShowcase } from './components/LiveCoverageShowcase';
import { ServicesAndPricing } from './components/ServicesAndPricing';
import { CoverageSection } from './components/CoverageSection';
import { FaqSection } from './components/FaqSection';
import { ReviewsSection } from './components/ReviewsSection';
import { DocumentSubmissionForm } from './components/DocumentSubmissionForm';
import { Footer } from './components/Footer';
import { AssetLightboxModal } from './components/AssetLightboxModal';
import type { ServiceTier } from './data/processServingData';

export default function App() {
  const [selectedTier, setSelectedTier] = useState<ServiceTier['id']>('standard');
  const [selectedCountyId, setSelectedCountyId] = useState<string | null>(null);
  const [prefilledLocation, setPrefilledLocation] = useState<{
    zip: string;
    city: string;
    stateAbbr: 'ME' | 'NH';
  } | null>(null);
  const [formOpenNonce, setFormOpenNonce] = useState(0);
  const [modalAsset, setModalAsset] = useState<'card' | 'flyer' | null>(null);

  const handleSelectTierFromPricing = (tierId: ServiceTier['id']) => {
    setSelectedTier(tierId);
    setFormOpenNonce((n) => n + 1);
  };

  const handleUseLocation = (zip: string, city: string, stateAbbr: 'ME' | 'NH') => {
    setPrefilledLocation({ zip, city, stateAbbr });
    setFormOpenNonce((n) => n + 1);
  };

  const scrollToCoverageDirectory = () => {
    const coverageEl = document.getElementById('coverage');
    if (coverageEl) {
      coverageEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCountyAndJump = (countyId: string | null) => {
    setSelectedCountyId(countyId);
    scrollToCoverageDirectory();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#040B16] text-slate-100 overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        <HeroSection />

        <LiveCoverageShowcase
          selectedCountyId={selectedCountyId}
          onSelectCountyAndJump={handleSelectCountyAndJump}
          onClearCountySelection={() => setSelectedCountyId(null)}
          onJumpToCoverage={scrollToCoverageDirectory}
        />

        <ServicesAndPricing
          selectedTier={selectedTier}
          onSelectTier={handleSelectTierFromPricing}
        />

        <CoverageSection
          selectedCountyId={selectedCountyId}
          onSelectCounty={setSelectedCountyId}
          onUseLocationInForm={handleUseLocation}
        />

        <FaqSection />

        <ReviewsSection />

        <DocumentSubmissionForm
          selectedTier={selectedTier}
          onChangeTier={setSelectedTier}
          prefilledLocation={prefilledLocation}
          formOpenNonce={formOpenNonce}
          onOpenAssetModal={setModalAsset}
        />
      </main>

      <Footer />

      <AssetLightboxModal asset={modalAsset} onClose={() => setModalAsset(null)} />
    </div>
  );
}
