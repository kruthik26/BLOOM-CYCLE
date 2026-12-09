import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { AIChatWidget } from './components/AIChatWidget';
import { FloralBurstOverlay } from './components/FloralBurstOverlay';
import { SiteTranslator } from './components/SiteTranslator';
import { ViewingNotificationToast } from './components/ViewingNotificationToast';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { EventsPage } from './pages/EventsPage';
import { EventCategoryPage } from './pages/EventCategoryPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { BookingPage } from './pages/BookingPage';
import { PreviousWorkPage } from './pages/PreviousWorkPage';
import { EnvironmentalImpactPage } from './pages/EnvironmentalImpactPage';
import { AIStudioPage } from './pages/AIStudioPage';
import { OurStoryPage } from './pages/OurStoryPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { PolicyPage } from './pages/PolicyPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);
  return null;
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SiteTranslator />
        <div className="flex min-h-screen flex-col overflow-x-hidden bg-cream text-forest">
          <Navbar />
          <main className="flex-1 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:id" element={<ProductDetailPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:slug" element={<EventCategoryPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/previous-work" element={<PreviousWorkPage />} />
              <Route path="/environmental-impact" element={<EnvironmentalImpactPage />} />
              <Route path="/custom-design" element={<AIStudioPage />} />
              <Route path="/ai-studio" element={<AIStudioPage />} />
              <Route path="/our-story" element={<OurStoryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/policy/:type" element={<PolicyPage />} />
            </Routes>
          </main>
          <Footer />
          <AIChatWidget />
          <ViewingNotificationToast />
          <WhatsAppFloat />
          <FloralBurstOverlay />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
