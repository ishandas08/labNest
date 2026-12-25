import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthModal } from './components/AuthModal/AuthModal';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { LocationModal } from './components/LocationModal/LocationModal';
import { ToastContainer } from './components/Toast/ToastContainer';
import { AppProvider } from './context/AppContext';
import { BookingCheckoutPage } from './pages/BookingCheckout/BookingCheckoutPage';
import { BookingConfirmationPage } from './pages/BookingConfirmation/BookingConfirmationPage';
import { CentreDetailsPage } from './pages/CentreListing/CentreDetailsPage';
import { CentreListingPage } from './pages/CentreListing/CentreListingPage';
import { CollectorListingPage } from './pages/CollectorListing/CollectorListingPage';
import { HomePage } from './pages/Home/HomePage';
import { LoginPage } from './pages/Login/LoginPage';
import { MyBookingsPage } from './pages/MyBookings/MyBookingsPage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { TestDetailsPage } from './pages/TestDetails/TestDetailsPage';
import { TestListingPage } from './pages/TestListing/TestListingPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-white text-[#0A2540]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/tests" element={<TestListingPage />} />
                <Route path="/tests/:slug" element={<TestDetailsPage />} />
                <Route path="/collectors" element={<CollectorListingPage />} />
                <Route path="/centres" element={<CentreListingPage />} />
                <Route path="/centres/:centreId" element={<CentreDetailsPage />} />
                <Route path="/checkout" element={<BookingCheckoutPage />} />
                <Route path="/confirmation/:bookingId" element={<BookingConfirmationPage />} />
                <Route path="/bookings" element={<MyBookingsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <LocationModal />
          <AuthModal />
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
