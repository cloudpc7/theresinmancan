import Button from '../../../components/Button.jsx';
import Hero from '../../../components/Hero.jsx';
import elephant from '../../../assets/optimized/hero-elephant.webp';
import elephantSmall from '../../../assets/optimized/hero-elephant-800.webp';

export default function CatalogHero() {
  return (
    <Hero
      className="lg:bg-linear-to-b lg:from-[#012c3b] lg:via-[#013040] lg:to-[#012c3b] lg:[--copy-gap:11.1vw] lg:[--copy-width:38vw]"
      title={'Find the piece that\nmoves you'}
      subtitle="Explore our catalogs of pyramids, spheres, windows and coasters, each holding a little wonder in clear resin."
      actions={
        <Button to="#collections" variant="onDark" className="w-full sm:w-auto">
          Browse the catalogs
        </Button>
      }
      media={
        <img
          src={elephant}
          srcSet={`${elephantSmall} 800w, ${elephant} 1536w`}
          sizes="(min-width: 1024px) 1440px, (min-width: 540px) 100vw, 540px"
          width={1536}
          height={1024}
          alt="An elephant with long tusks, lit by warm golden light"
          fetchPriority="high"
          className="size-full object-cover object-[97%_50%] lg:object-center"
        />
      }
    />
  );
}
