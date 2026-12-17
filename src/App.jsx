import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import DestinationDetailsPage from './pages/DestinationDetailsPage';
import WeatherExplorerPage from './pages/WeatherExplorerPage';
import ComparePage from './pages/ComparePage';
import FavouritesPage from './pages/FavouritesPage';
import AboutPage from './pages/AboutPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A2421]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/destination" element={<DestinationDetailsPage />} />
            <Route path="/destination/:slug" element={<DestinationDetailsPage />} />
            <Route path="/weather" element={<WeatherExplorerPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/favourites" element={<FavouritesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
