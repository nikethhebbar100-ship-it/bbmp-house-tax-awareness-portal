import React from 'react';
import { Link } from 'react-router-dom';
import OfficialPortalBanner from '../components/OfficialPortalBanner';

const TAX_TOPICS = [
  {
    number: '01',
    title: 'What is house/property tax?',
    body: 'House or property tax is an annual local tax levied by municipal authorities in Bengaluru on residential and commercial buildings as well as vacant land within city limits.'
  },
  {
    number: '02',
    title: 'Why is property tax collected?',
    body: 'Municipal corporations need steady local revenue to maintain public civic services. Property tax is one of the primary revenue sources that keeps neighbourhood services running smoothly.'
  },
  {
    number: '03',
    title: 'Who is responsible for paying property tax?',
    body: 'The legal owner of the property (individual homeowner, joint owners, apartment owner, or commercial building owner) is responsible for assessing and paying property tax each assessment year.'
  },
  {
    number: '04',
    title: 'How is property tax used for local development?',
    body: 'Collected funds support road repairs, footpaths, stormwater drains, street lighting, parks, solid waste collection, public health centres, and community infrastructure across wards.'
  },
  {
    number: '05',
    title: 'Importance of paying tax on time',
    body: 'Timely payment avoids avoidable late-payment charges, keeps property tax records up to date for loans or property transfers, and ensures uninterrupted civic development.'
  },
  {
    number: '06',
    title: 'Due dates and late payment penalties',
    body: 'Municipal authorities announce official assessment schedules, early-payment rebates (when applicable), due dates, and interest/penalty rules each year. Illustrative Example Only: If a sample annual tax is Rs. 2,500 and is paid after the official deadline, municipal rules typically apply a monthly percentage penalty on the unpaid amount. Always verify exact current-year dates and rates directly on the official Bengaluru property tax portal.'
  },
  {
    number: '07',
    title: 'Benefits of digital property tax payment',
    body: 'Online payment eliminates standing in queues, operates 24/7 from mobile or desktop, provides instant digital receipts, reduces paperwork errors, and maintains an easily verifiable payment history.'
  }
];

const DIGITAL_AWARENESS_POINTS = [
  {
    title: 'Advantages of Digital House Tax Payment',
    text: 'Pay from home in minutes, avoid travel and long queues at civic centres, receive instant digital confirmation, and keep downloadable receipts safely stored.'
  },
  {
    title: 'Importance of Timely Tax Payment',
    text: 'Paying within the announced window helps residents stay penalty-free and ensures municipal bodies can plan local road, drainage, and sanitation work on schedule.'
  },
  {
    title: 'How Online Payment Methods Work',
    text: 'Residents can pay via UPI (scan/UPI ID approval on mobile apps), Debit/Credit Cards (card authorization + OTP), or Net Banking (secure bank login redirect). In this demonstration portal, these methods are safely simulated without collecting real credentials.'
  },
  {
    title: 'Common Difficulties Faced by Residents',
    text: 'Many residents face confusion over Property ID / SAS application numbers, fear of online payment errors, lack of awareness about due dates, or unfamiliarity with portal navigation.'
  },
  {
    title: 'How WhatsApp Can Spread Awareness',
    text: 'Resident Welfare Associations (RWAs) and community volunteers can share simple bilingual reminders, step-by-step checklists, and official portal links via neighbourhood WhatsApp groups.'
  },
  {
    title: 'Importance of Posters and Social Media',
    text: 'Visual posters in apartment notice boards, local shops, and community social media feeds translate complex tax rules into clear, memorable infographics.'
  },
  {
    title: 'How Digital Media Improves Tax Awareness',
    text: 'Interactive demo portals, short explainer videos, and digital surveys empower first-time online users to practice safely before visiting the official government portal.'
  }
];

export default function AboutTaxPage() {
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>About House Tax &amp; Digital Awareness</h1>
          <p>
            Simple, resident-friendly guide to property tax fundamentals and how digital media
            simplifies compliance.
          </p>
        </div>
      </div>

      {/* Section 6: About House Tax */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Understanding House / Property Tax</h2>
            <p>
              Essential concepts every Bengaluru resident should know. Any numerical example below
              is clearly marked as illustrative only.
            </p>
          </div>

          <div className="grid-2">
            {TAX_TOPICS.map((topic) => (
              <article key={topic.number} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem' }}>
                  <span
                    style={{
                      background: 'var(--blue-700)',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px'
                    }}
                  >
                    {topic.number}
                  </span>
                  <h3 style={{ margin: 0 }}>{topic.title}</h3>
                </div>
                <p>{topic.body}</p>
              </article>
            ))}
          </div>

          <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
            <strong>Note on Official Rules &amp; Rates:</strong> This educational demonstration portal
            does not publish or invent official municipal tax rates, zone classifications, rebate
            percentages, or penalty schedules. Please refer to the{' '}
            <a
              href="https://bbmptax.karnataka.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', fontWeight: 700 }}
            >
              Official Property Tax Portal
            </a>{' '}
            for official notifications.
          </div>
        </div>
      </section>

      {/* Section 12: Digital Awareness Section */}
      <section id="digital-awareness" className="section section-muted">
        <div className="container">
          <div className="section-header">
            <h2>Digital Media &amp; Online Tax Payment Awareness</h2>
            <p>
              How digital tools, community messaging, and step-by-step awareness campaigns help
              residents adopt convenient online tax payments.
            </p>
          </div>

          <div className="grid-3">
            {DIGITAL_AWARENESS_POINTS.map((item) => (
              <div key={item.title} className="card">
                <div className="card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link to="/pay-tax" className="btn btn-primary">
              Try Safe Demo Payment →
            </Link>
            <Link to="/survey" className="btn btn-secondary">
              Take Awareness Survey →
            </Link>
          </div>
        </div>
      </section>

      <OfficialPortalBanner />
    </div>
  );
}
