import React from 'react';

export default function OfficialPortalBanner() {
  return (
    <section className="section">
      <div className="container">
        <div className="official-portal-box">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ maxWidth: '68ch' }}>
              <span className="badge badge-demo" style={{ marginBottom: '0.6rem' }}>
                OFFICIAL PORTAL REDIRECT
              </span>
              <h2 style={{ margin: '0 0 0.5rem', color: 'var(--blue-950)' }}>
                Pay Actual Property Tax
              </h2>
              <p style={{ margin: 0, color: 'var(--slate-700)', fontSize: '0.95rem' }}>
                Our online payment feature is created only for educational demonstration purposes.
                No actual tax payment is collected through this website. For genuine property tax
                payments, please visit the official Bengaluru property tax portal.
              </p>
            </div>
            <div>
              <a
                href="https://bbmptax.karnataka.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Visit Official BBMP Property Tax Portal ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
