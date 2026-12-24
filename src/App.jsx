import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SetupWarning from './components/SetupWarning';
import HomePage from './pages/HomePage';
import AboutTaxPage from './pages/AboutTaxPage';
import PropertySearchPage from './pages/PropertySearchPage';
import PayTaxPage from './pages/PayTaxPage';
import PaymentStatusPage from './pages/PaymentStatusPage';
import PaymentHistoryPage from './pages/PaymentHistoryPage';
import SurveyPage from './pages/SurveyPage';
import AboutUsPage from './pages/AboutUsPage';
import AdminPage from './pages/AdminPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <div className="app-shell">
        <Navbar />
        <SetupWarning />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about-tax" element={<AboutTaxPage />} />
            <Route path="/property-search" element={<PropertySearchPage />} />
            <Route path="/pay-tax" element={<PayTaxPage />} />
            <Route path="/payment-status" element={<PaymentStatusPage />} />
            <Route path="/payment-history" element={<PaymentHistoryPage />} />
            <Route path="/survey" element={<SurveyPage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
