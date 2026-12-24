import React, { Suspense, lazy, useEffect } from 'react';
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

const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const EventCategoryPage = lazy(() =>
  import('./pages/EventCategoryPage').then((m) => ({ default: m.EventCategoryPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const PreviousWorkPage = lazy(() =>
  import('./pages/PreviousWorkPage').then((m) => ({ default: m.PreviousWorkPage }))
);
const EnvironmentalImpactPage = lazy(() =>
  import('./pages/EnvironmentalImpactPage').then((m) => ({ default: m.EnvironmentalImpactPage }))
);
const AIStudioPage = lazy(() =>
  import('./pages/AIStudioPage').then((m) => ({ default: m.AIStudioPage }))
);
const OurStoryPage = lazy(() =>
  import('./pages/OurStoryPage').then((m) => ({ default: m.OurStoryPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const PolicyPage = lazy(() => import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage })));

const PageLoader: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center px-4">
    <div className="flex items-center gap-2.5 rounded-full border border-plum/15 bg-white px-5 py-2.5 text-xs font-semibold text-plum shadow-soft">
      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-magenta border-t-transparent" />
      Loading...
    </div>
  </div>
);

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
            <Suspense fallback={<PageLoader />}>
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
            </Suspense>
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
