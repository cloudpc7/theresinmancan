import Button from '../../../components/Button.jsx';
import Hero from '../../../components/Hero.jsx';
import jaguar from '../../../assets/optimized/hero-jaguar.webp';
import jaguarSmall from '../../../assets/optimized/hero-jaguar-800.webp';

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
    />
  );
}
