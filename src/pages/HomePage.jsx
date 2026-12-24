import React from 'react';
import { Link } from 'react-router-dom';
import OfficialPortalBanner from '../components/OfficialPortalBanner';

const ACTION_CARDS = [
  {
    title: 'Learn About House Tax',
    description:
      'Understand what property tax is, why it matters for Bengaluru civic infrastructure, and how digital payments work.',
    to: '/about-tax',
    cta: 'Read Guide',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    )
  },
  {
    title: 'Search Property Details',
    description:
      'Look up sample property records (DEMO10001–DEMO10003) to view assessment details and outstanding demo balance.',
    to: '/property-search',
    cta: 'Search Now',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    )
  },
  {
    title: 'Pay House Tax (Demo)',
    description:
      'Experience a simulated online tax payment workflow using UPI, Cards, or Net Banking without real money.',
    to: '/pay-tax',
    cta: 'Try Demo Payment',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    )
  },
  {
    title: 'Check Payment Status',
    description:
      'Track demo transaction status by Property ID or Transaction ID and download demo PDF receipts.',
    to: '/payment-status',
    cta: 'Track Status',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    )
  }
];

const HIGHLIGHTS = [
  {
    title: 'Easy access to tax information.',
    detail:
      'Clear, jargon-free explanations of property tax basics, local civic development usage, and official portal links.'
  },
  {
    title: 'Digital payment awareness.',
    detail:
      'Step-by-step guidance on how UPI, cards, and net banking simplify tax compliance and how digital media bridges awareness gaps.'
  },
  {
    title: 'Convenient online payment experience.',
    detail:
      'Interactive demonstration workflow showing how residents can verify balances and complete payments safely in minutes.'
  },
  {
    title: 'Payment tracking and transparency.',
    detail:
      'Persistent database tracking for demo transaction IDs, real-time balance updates, payment history, and downloadable demo receipts.'
  }
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <span>Educational Portal · Digital Tax Awareness &amp; Demo Mode</span>
            </div>
            <h1>HOUSE TAX AWARENESS PORTAL</h1>
            <p className="hero-tagline">Understand. Pay Digitally. Stay Informed.</p>
            <p className="hero-desc">
              Property tax is a vital source of funding for Bengaluru&apos;s roads, street lighting,
              waste management, and civic amenities. This educational portal helps residents
              understand house tax, explore digital payment methods through a safe demonstration
              mode, and participate in our Tax Awareness Gap Survey.
            </p>
            <div className="hero-actions">
              <Link to="/pay-tax" className="btn btn-primary">
                Pay House Tax (Demo)
              </Link>
              <Link to="/survey" className="btn btn-secondary">
                Take Awareness Survey
              </Link>
              <Link to="/about-tax#digital-awareness" className="btn btn-secondary">
                Digital Awareness Guide
              </Link>
            </div>
          </div>

          <div className="hero-illustration-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span className="badge badge-demo">DEMO MODE PORTAL</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)', fontWeight: 600 }}>
                Sample IDs: DEMO10001–10003
              </span>
            </div>

            <svg
              viewBox="0 0 360 190"
              width="100%"
              role="img"
              aria-label="Illustration of digital house tax awareness and online payment"
              style={{ display: 'block', marginBottom: '1rem' }}
            >
              <rect x="0" y="0" width="360" height="190" rx="12" fill="#eff6ff" />
              {/* House */}
              <path d="M55 95 L105 55 L155 95 Z" fill="#1d4ed8" />
              <rect x="67" y="95" width="76" height="58" rx="4" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2.5" />
              <rect x="95" y="117" width="20" height="36" rx="2" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
              <rect x="75" y="106" width="14" height="14" rx="2" fill="#bfdbfe" />
              <rect x="121" y="106" width="14" height="14" rx="2" fill="#bfdbfe" />
              {/* Arrow */}
              <path d="M170 105 H215" stroke="#2563eb" strokeWidth="3" strokeDasharray="5 4" />
              <path d="M208 98 L218 105 L208 112" fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
              {/* Digital Device / Receipt */}
              <rect x="230" y="40" width="88" height="122" rx="10" fill="#1e3a8a" />
              <rect x="237" y="52" width="74" height="92" rx="6" fill="#ffffff" />
              <circle cx="274" cy="78" r="14" fill="#dcfce7" />
              <path d="M267 78 L272 83 L282 72" fill="none" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="248" y="102" width="52" height="7" rx="3.5" fill="#cbd5e1" />
              <rect x="255" y="115" width="38" height="7" rx="3.5" fill="#dbeafe" />
              <rect x="248" y="128" width="52" height="10" rx="4" fill="#2563eb" />
            </svg>

            <div className="alert alert-info" style={{ marginBottom: 0, fontSize: '0.84rem' }}>
              <strong>Notice:</strong> This portal runs in demonstration mode only. No actual money
              is collected and sample property records are strictly for educational use.
            </div>
          </div>
        </div>
      </section>

      {/* Four Main Action Cards */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Explore Portal Features</h2>
            <p>
              Navigate through educational guides, sample property lookups, simulated online
              payments, and live status tracking.
            </p>
          </div>
          <div className="grid-4">
            {ACTION_CARDS.map((card) => (
              <Link key={card.to} to={card.to} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div className="card-icon" aria-hidden="true">
                    {card.icon}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                <div style={{ marginTop: '1.1rem', color: 'var(--blue-700)', fontWeight: 700, fontSize: '0.88rem' }}>
                  {card.cta} →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Key Highlights Section */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <h2>Why Digital House Tax Awareness Matters</h2>
            <p>
              Bridging the awareness gap helps citizens pay conveniently while supporting local
              civic infrastructure.
            </p>
          </div>
          <div className="grid-2">
            {HIGHLIGHTS.map((item, idx) => (
              <div key={item.title} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'var(--blue-700)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    flexShrink: 0
                  }}
                >
                  {idx + 1}
                </div>
                <div>
                  <h3 style={{ marginBottom: '0.3rem' }}>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div
            className="card"
            style={{
              marginTop: '1.75rem',
              background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
              color: '#ffffff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem'
            }}
          >
            <div>
              <h3 style={{ color: '#ffffff', margin: '0 0 0.35rem', fontSize: '1.25rem' }}>
                Help Our Community Research: Tax Awareness Gap Survey
              </h3>
              <p style={{ color: '#dbeafe', margin: 0 }}>
                Share your experience with house tax awareness and online payment methods in under
                2 minutes.
              </p>
            </div>
            <Link
              to="/survey"
              className="btn"
              style={{ background: '#ffffff', color: 'var(--blue-900)', fontWeight: 700 }}
            >
              Take Awareness Survey →
            </Link>
          </div>
        </div>
      </section>

      <OfficialPortalBanner />
    </div>
  );
}
