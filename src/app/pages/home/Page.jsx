import HomeAbout from './about.jsx';
import HomeCatalog from './catalog.jsx';
import HomeContact from './contact.jsx';
import HomeFeatured from './featured.jsx';
import HomeHero from './Hero.jsx';
import ShopDetails from '../../../components/ShopDetails.jsx';

const HomePage = () => {
    return (
        <>
         <ShopDetails />
         <HomeHero />
         <HomeFeatured />
         <HomeAbout />
         <HomeCatalog />
         <HomeContact />
        </>
    );
};

export default HomePage;
