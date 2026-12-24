import React from 'react';
import { Link } from 'react-router-dom';
import OfficialPortalBanner from '../components/OfficialPortalBanner';

export default function AboutUsPage() {
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>About Us &amp; Project Overview</h1>
          <p>
            Academic community initiative by 3rd Semester Electronics and Communication Engineering
            students at RNS Institute of Technology (RNSIT).
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="card">
              <span className="badge badge-demo" style={{ marginBottom: '0.75rem' }}>
                STUDENT COMMUNITY PROJECT – DEMO MODE
              </span>
              <h2 style={{ marginTop: 0, color: 'var(--blue-950)' }}>Institution &amp; Project Details</h2>
              <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="kv-item">
                  <div className="kv-label">Institution</div>
                  <div className="kv-value">RNS Institute of Technology (RNSIT)</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Department</div>
                  <div className="kv-value">Department of Electronics and Communication Engineering</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Academic Term</div>
                  <div className="kv-value">Community Project – Semester III</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Project Title</div>
                  <div className="kv-value">House Tax Collection Through Digital Media</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Proposed Topic</div>
                  <div className="kv-value">Tax Awareness Gap Survey</div>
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
                Our Semester III community project addresses this awareness gap by combining:
              </p>
              <ul style={{ color: 'var(--slate-700)', paddingLeft: '1.25rem' }}>
                <li>Simple, accessible educational guides on property tax and digital media outreach.</li>
                <li>A safe, non-financial demonstration portal to practice searching sample properties and simulating online payments.</li>
                <li>Persistent status tracking, transaction history, and demo PDF receipt downloads.</li>
                <li>A live Tax Awareness Gap Survey to measure community needs and digital readiness.</li>
              </ul>

              <div className="alert alert-info" style={{ marginTop: '1rem', marginBottom: 0 }}>
                <strong>Educational Boundary:</strong> This website is strictly an academic
                demonstration by RNSIT students. It does not represent BBMP and does not collect any
                actual funds or personal financial credentials.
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
