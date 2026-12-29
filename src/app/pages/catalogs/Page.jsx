import { useLocation, useSearchParams } from 'react-router';
import CareAndLighting from './CareAndLighting.jsx';
import CustomPieces from './CustomPieces.jsx';
import CatalogHero from './Hero.jsx';
import ShippingAndQuestions from './ShippingAndQuestions.jsx';
import CatalogShowCase from './ShowCase.jsx';
import { useHydrated } from '../../../hooks/useHydrated.js';

// /catalogs?collection=<id> opens that collection's panel. With &piece=<id> it opens on the details of that piece.
// The search results link to it.
const CatalogPage = () => {
    const { key } = useLocation();
    const [searchParams] = useSearchParams();
    // The page that the build wrote out has no panel open, so the panel opens right after.
    const openId = useHydrated() ? searchParams.get('collection') : null;

    return (
        <>
         <CatalogHero />
         {/* The key starts it fresh for each link, so the same link opens the window again. */}
         <CatalogShowCase key={openId && key} openId={openId} openPieceId={searchParams.get('piece')} />
         <CareAndLighting />
         <CustomPieces />
         <ShippingAndQuestions />
        </>
    );
};

export default CatalogPage;
