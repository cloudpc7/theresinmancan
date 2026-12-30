import CareAndLighting from './CareAndLighting.jsx';
import CustomPieces from './CustomPieces.jsx';
import CatalogHero from './Hero.jsx';
import ShippingAndQuestions from './ShippingAndQuestions.jsx';
import CatalogShowCase from './ShowCase.jsx';

const CatalogPage = () => {
    return (
        <>
         <CatalogHero />
         <CatalogShowCase />
         <CareAndLighting />
         <CustomPieces />
         <ShippingAndQuestions />
        </>
    );
};

export default CatalogPage;
