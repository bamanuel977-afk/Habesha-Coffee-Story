import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { StoryPage } from './pages/StoryPage';
import { LocationsPage } from './pages/LocationsPage';
import { JournalPage } from './pages/JournalPage';
import { GiftBuilderPage } from './pages/GiftBuilderPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { ContactPage } from './pages/ContactPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#F4EFE5] text-[#21170F]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/coffee" element={<ShopPage />} />
              <Route path="/coffee/:slug" element={<ProductDetailPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/story" element={<StoryPage />} />
              <Route path="/locations" element={<LocationsPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:slug" element={<JournalPage />} />
              <Route path="/gifts" element={<GiftBuilderPage />} />
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/signin" element={<AuthPage initialMode="login" />} />
              <Route path="/signup" element={<AuthPage initialMode="register" />} />
              <Route path="/login" element={<Navigate to="/signin" replace />} />
              <Route path="/register" element={<Navigate to="/signup" replace />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <ToastContainer />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}
