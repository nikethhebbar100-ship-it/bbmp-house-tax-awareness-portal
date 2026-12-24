import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>House Tax Awareness Portal</h4>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem' }}>
              An educational web portal designed to help residents understand property tax and
              practice online tax payment workflows safely.
            </p>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem' }}>
              <strong>Focus:</strong> House Tax Collection Through Digital Media
              <br />
              <strong>Survey:</strong> Tax Awareness Gap Survey
            </p>
            <span className="demo-pill">DEMO MODE – EDUCATIONAL PORTAL</span>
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
              This website operates in demonstration mode and does not collect real property tax.
              For actual payments, use the official Bengaluru municipal property tax portal:
            </p>
            <a
              href="https://bbmptax.karnataka.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Visit Official Property Tax Portal ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            House Tax Awareness Portal · Educational Demonstration Only.
          </span>
          <span>Sample property data &amp; simulated payments only.</span>
        </div>
      </div>
    </footer>
  );
}
