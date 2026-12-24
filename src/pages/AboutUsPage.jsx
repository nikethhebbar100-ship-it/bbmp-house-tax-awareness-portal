import React from 'react';
import { Link } from 'react-router-dom';
import OfficialPortalBanner from '../components/OfficialPortalBanner';

export default function AboutUsPage() {
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>About Us &amp; Portal Overview</h1>
          <p>
            Digital awareness initiative focused on simplifying house tax education and online
            payment understanding for residents.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="card">
              <span className="badge badge-demo" style={{ marginBottom: '0.75rem' }}>
                DEMO MODE – EDUCATIONAL PORTAL
              </span>
              <h2 style={{ marginTop: 0, color: 'var(--blue-950)' }}>Portal Information</h2>
              <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="kv-item">
                  <div className="kv-label">Portal Name</div>
                  <div className="kv-value">House Tax Awareness Portal</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Initiative Focus</div>
                  <div className="kv-value">House Tax Collection Through Digital Media</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Research Topic</div>
                  <div className="kv-value">Tax Awareness Gap Survey</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Operation Mode</div>
                  <div className="kv-value">Educational Demonstration (Sample Data Only)</div>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 style={{ marginTop: 0, color: 'var(--blue-950)' }}>
                Objective &amp; Digital Awareness Contribution
              </h2>
              <p style={{ color: 'var(--slate-700)' }}>
                Many urban residents want to comply with civic responsibilities such as annual house
                and property tax, yet hesitate to use online portals due to unfamiliarity with
                Property ID lookups, digital payment workflows, due dates, or fear of transaction
                errors.
              </p>
              <p style={{ color: 'var(--slate-700)' }}>
                The House Tax Awareness Portal helps bridge this awareness gap by combining:
              </p>
              <ul style={{ color: 'var(--slate-700)', paddingLeft: '1.25rem' }}>
                <li>Simple, accessible educational guides on property tax and digital media outreach.</li>
                <li>A safe, non-financial demonstration portal to practice searching sample properties and simulating online payments.</li>
                <li>Persistent status tracking, transaction history, and demo PDF receipt downloads.</li>
                <li>A live Tax Awareness Gap Survey to measure resident needs and digital readiness.</li>
              </ul>

              <div className="alert alert-info" style={{ marginTop: '1rem', marginBottom: 0 }}>
                <strong>Educational Boundary:</strong> This website operates strictly in
                demonstration mode. It is not an official government portal and does not collect
                any actual funds or personal financial credentials.
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/survey" className="btn btn-primary">
                  Participate in Survey
                </Link>
                <Link to="/pay-tax" className="btn btn-secondary">
                  Try Demo Payment
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <OfficialPortalBanner />
    </div>
  );
}
