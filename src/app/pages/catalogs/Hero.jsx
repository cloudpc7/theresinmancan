import Button from '../../../components/Button.jsx';
import Hero from '../../../components/Hero.jsx';
import HeroPiece from '../../../components/HeroPiece.jsx';
import elephant from '../../../assets/optimized/hero-elephant.webp';
import elephantSmall from '../../../assets/optimized/hero-elephant-800.webp';
import crystalElephant from '../../../assets/optimized/hero-piece-elephant.webp';

// The piece is for sale. When it sells, show another one here.
export default function CatalogHero() {
  return (
    <Hero
      className="lg:bg-linear-to-b lg:from-[#012c3b] lg:via-[#013040] lg:to-[#012c3b] lg:[--copy-width:38vw]"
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
      piece={
        <HeroPiece
          src={crystalElephant}
          alt="A black elephant with its trunk raised, in front of glowing pale green resin crystals"
          width={696}
          height={598}
          className="[--base:calc(100%-22rem)] [--cx:calc(1.5rem+var(--pw)/2)] [--pw:min(11rem,45vw)] md:[--base:calc(100%-29rem)] md:[--pw:17rem] lg:[--base:0px] lg:[--cx:48.5%] lg:[--pw:min(24vw,37svh,28rem)]"
        />
      }
    />
  );
}
