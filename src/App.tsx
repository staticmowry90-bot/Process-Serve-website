import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LiveCoverageShowcase } from './components/LiveCoverageShowcase';
import { ServicesAndPricing } from './components/ServicesAndPricing';
import { SubpoenaDomesticationSection } from './components/SubpoenaDomesticationSection';
import { CoverageSection } from './components/CoverageSection';
import { FaqSection } from './components/FaqSection';
import { ReviewsSection } from './components/ReviewsSection';
import { DocumentSubmissionForm } from './components/DocumentSubmissionForm';
import { AssetLightboxModal } from './components/AssetLightboxModal';
import { AnalyticsDashboardModal } from './components/AnalyticsDashboardModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { trackPageView } from './utils/analyticsTracker';
import type { ServiceOptionId, ServiceTier, UiddaOptionId } from './data/processServingData';

export default function App() {
  const [selectedTier, setSelectedTier] = useState<ServiceOptionId>('standard');
  const [selectedCountyId, setSelectedCountyId] = useState<string | null>(null);
  const [prefilledLocation, setPrefilledLocation] = useState<{
    zip: string;
    city: string;
    stateAbbr: 'ME' | 'NH';
  } | null>(null);
  const [formOpenNonce, setFormOpenNonce] = useState(0);
  const [modalAsset, setModalAsset] = useState<'card' | 'flyer' | null>(null);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  useEffect(() => {
    void trackPageView();

    const syncAnalyticsHash = () => {
      if (window.location.hash === '#analytics') {
        setIsAnalyticsOpen(true);
      }
    };

    try {
      if (window.sessionStorage.getItem('smps_reopen_analytics') === '1') {
        window.sessionStorage.removeItem('smps_reopen_analytics');
        setIsAnalyticsOpen(true);
      }
    } catch {
      // Ignore storage access restrictions
    }

    syncAnalyticsHash();
    window.addEventListener('hashchange', syncAnalyticsHash);
    return () => window.removeEventListener('hashchange', syncAnalyticsHash);
  }, []);

  const handleCloseAnalytics = () => {
    setIsAnalyticsOpen(false);
    if (window.location.hash === '#analytics') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleSelectTierFromPricing = (tierId: ServiceTier['id']) => {
    setSelectedTier(tierId);
    setFormOpenNonce((n) => n + 1);
  };

  const handleSelectUiddaOption = (optionId: UiddaOptionId) => {
    setSelectedTier(optionId);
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
    <ErrorBoundary>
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

          <SubpoenaDomesticationSection
            selectedOption={selectedTier}
            onSelectUiddaOption={handleSelectUiddaOption}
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

        <Footer onOpenAnalytics={() => setIsAnalyticsOpen(true)} />

        <AssetLightboxModal asset={modalAsset} onClose={() => setModalAsset(null)} />

        <AnalyticsDashboardModal isOpen={isAnalyticsOpen} onClose={handleCloseAnalytics} />
      </div>
    </ErrorBoundary>
  );
}
