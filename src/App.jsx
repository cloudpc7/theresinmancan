import { BrowserRouter, Outlet, Routes, Route, useLocation } from "react-router";
import Footer from "./components/Footer.jsx";
import Navigation from "./components/Navigation.jsx";
import Seo from "./components/Seo.jsx";
import HomePage from "./app/pages/home/Page.jsx";
import CartPage from "./app/pages/cart/page.jsx";
import CatalogPage from "./app/pages/catalogs/Page.jsx";
import NotFoundPage from "./app/pages/not-found/page.jsx";
import { getPage, PAGES, SITE_NAME } from "./constants/pages.js";
import { useCatalogPanel } from "./hooks/useCatalogPanel.js";
import { useHydrated } from "./hooks/useHydrated.js";
import { useInventory } from "./hooks/useInventory.js";
import { useNavigationScroll } from "./hooks/useNavigationScroll.js";
import { findPiece } from "./utils/inventory.js";

const MAIN_ID = "main-content";

// Every page shares the navigation and the footer, which stays at the bottom of the window on short pages.
// tabIndex lets the "Skip to main content" link and useNavigationScroll move focus to the page.
function Layout() {
  useNavigationScroll(MAIN_ID);
  const { catalogs } = useInventory(); // Loads it once for every page, and for the search in the navigation.
  const page = getPage(useLocation().pathname);
  // While the details of a piece are open, the page is named after it. The page that the build wrote out isn't.
  const { collectionId, pieceId } = useCatalogPanel();
  const piece = findPiece(catalogs, collectionId, pieceId);
  const title = useHydrated() && piece ? `${piece.name} | ${SITE_NAME}` : page.title;

  return (
    <div className="flex min-h-svh flex-col">
      <Seo {...page} title={title} />
      <Navigation />
      <main id={MAIN_ID} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Routes between the home, collections and cart pages. Any other address shows "Page not found".
// A new page also goes into constants/pages.js, for its title, its description and the sitemap.
// Router: entry-server.jsx passes one that works without a browser.
export default function App({ Router = BrowserRouter, ...routerProps }) {
  return (
    <Router {...routerProps}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path={PAGES.catalog.pattern} element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
