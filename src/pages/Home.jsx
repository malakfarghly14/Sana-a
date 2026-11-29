import { Hero } from '../components/sections/Hero.jsx';
import { FeaturesStrip } from '../components/sections/FeaturesStrip.jsx';
import { Categories } from '../components/sections/Categories.jsx';
import { FeaturedProducts } from '../components/sections/FeaturedProducts.jsx';
import { OffersBanner } from '../components/sections/OffersBanner.jsx';
import { ArtisanStory } from '../components/sections/ArtisanStory.jsx';
import { GiftBanner } from '../components/sections/GiftBanner.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';

export function Home() {
  return (
    <>
      <Hero />
      <Reveal>
        <FeaturesStrip />
      </Reveal>
      <Reveal delay={60}>
        <Categories />
      </Reveal>
      <Reveal delay={60}>
        <FeaturedProducts />
      </Reveal>
      <Reveal delay={60}>
        <OffersBanner />
      </Reveal>
      <Reveal delay={60}>
        <ArtisanStory />
      </Reveal>
      <Reveal delay={60}>
        <GiftBanner />
      </Reveal>
    </>
  );
}

export default Home;
