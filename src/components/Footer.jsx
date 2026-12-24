import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>BBMP House Tax Awareness Portal</h4>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem' }}>
              RNS Institute of Technology (RNSIT) — Department of Electronics and Communication
              Engineering (Semester III Community Project).
            </p>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem' }}>
              <strong>Project Title:</strong> House Tax Collection Through Digital Media
              <br />
              <strong>Proposed Topic:</strong> Tax Awareness Gap Survey
            </p>
            <span className="demo-pill">STUDENT COMMUNITY PROJECT – DEMO MODE</span>
          </div>

          <div>
            <h4>Portal Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about-tax">About House Tax</Link></li>
              <li><Link to="/property-search">Property Search</Link></li>
              <li><Link to="/pay-tax">Pay Tax (Demo)</Link></li>
              <li><Link to="/payment-status">Payment Status</Link></li>
              <li><Link to="/payment-history">Payment History</Link></li>
              <li><Link to="/survey">Awareness Survey</Link></li>
              <li><Link to="/about-us">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4>Official Tax Payment</h4>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem' }}>
              This website is an educational student project and does not collect real property tax.
              For actual payments, use the official Government of Karnataka BBMP portal:
            </p>
            <a
              href="https://bbmptax.karnataka.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Visit Official BBMP Portal ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            RNSIT Community Project · Not an official BBMP government website.
          </span>
          <span>Sample property data &amp; simulated payments only.</span>
        </div>
      </div>
    </footer>
  );
}
