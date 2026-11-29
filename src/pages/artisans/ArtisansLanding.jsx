import { ArtisansHero } from './ArtisansHero.jsx';
import { WhyJoin } from './WhyJoin.jsx';
import { HowItWorks } from './HowItWorks.jsx';
import { Commission } from './Commission.jsx';
import { ArtisanStories } from './ArtisanStories.jsx';
import { FAQ } from './FAQ.jsx';
import { SellerAuthSection } from './SellerAuthSection.jsx';

export function ArtisansLanding() {
  return (
    <>
      <ArtisansHero />
      <WhyJoin />
      <HowItWorks />
      <Commission />
      <ArtisanStories />
      <FAQ />
      <SellerAuthSection />
    </>
  );
}

export default ArtisansLanding;
