import Button from '../../../components/Button.jsx';
import Hero from '../../../components/Hero.jsx';
import HeroPiece from '../../../components/HeroPiece.jsx';
import jaguar from '../../../assets/optimized/hero-jaguar.webp';
import jaguarSmall from '../../../assets/optimized/hero-jaguar-800.webp';
import cheetahPyramid from '../../../assets/optimized/hero-piece-cheetah.webp';

// The piece is for sale. When it sells, show another one here.
export default function HomeHero() {
  return (
    <Hero
      className="lg:bg-linear-to-b lg:from-[#082d37] lg:to-[#00232e]"
      title={'Resin art\nthat catches the light'}
      subtitle={'One-of-a-kind character for your home,\nor a gift they will keep.'}
      actions={
        <Button to="/catalogs" variant="onDark" className="w-full sm:w-auto">
          Shop sculptures
        </Button>
      }
      media={
        <img
          src={jaguar}
          srcSet={`${jaguarSmall} 800w, ${jaguar} 1536w`}
          sizes="(min-width: 1024px) 1440px, (min-width: 540px) 100vw, 540px"
          width={1536}
          height={1024}
          alt="A jaguar with golden eyes looking straight at you"
          fetchPriority="high"
          className="size-full object-cover object-right-top lg:object-[50%_8%]"
        />
      }
      piece={
        <HeroPiece
          src={cheetahPyramid}
          alt="A clear resin pyramid with a black and gold cheetah face, lit gold from below"
          width={629}
          height={682}
          className="[--base:calc(100%-22rem)] [--cx:calc(1.5rem+var(--pw)/2)] [--pw:min(9rem,37vw)] md:[--base:calc(100%-29rem)] md:[--pw:15rem] lg:[--base:0px] lg:[--cx:52.5%] lg:[--pw:min(22vw,41svh,26rem)]"
        />
      }
    />
  );
}
