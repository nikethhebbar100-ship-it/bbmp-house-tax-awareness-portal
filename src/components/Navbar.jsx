import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about-tax', label: 'About House Tax' },
  { to: '/property-search', label: 'Property Search' },
  { to: '/pay-tax', label: 'Pay Tax' },
  { to: '/payment-status', label: 'Payment Status' },
  { to: '/payment-history', label: 'Payment History' },
  { to: '/survey', label: 'Awareness Survey' },
  { to: '/about-us', label: 'About Us' }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="demo-top-banner" role="banner">
        <span className="demo-pill">STUDENT COMMUNITY PROJECT – DEMO MODE</span>
        <span>
          RNS Institute of Technology (RNSIT) · Dept. of ECE · 3rd Semester · Educational Demo Only
        </span>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <NavLink to="/" className="brand" onClick={closeMenu}>
            <div className="brand-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5 9.5V20h14V9.5" />
                <path d="M9 20v-6h6v6" />
              </svg>
            </div>
            <div>
              <div className="brand-title">BBMP House Tax Awareness Portal</div>
              <div className="brand-sub">RNSIT Student Project · Demo Simulation</div>
            </div>
          </NavLink>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕ Close' : '☰ Menu'}
          </button>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              onClick={closeMenu}
              className={({ isActive }) => `nav-link nav-admin-link ${isActive ? 'active' : ''}`}
            >
              Admin Login
            </NavLink>
          </nav>
        </div>
      </header>
    </>
  );
}
