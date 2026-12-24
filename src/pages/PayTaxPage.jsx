import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  derivePropertyStatus,
  formatCurrency,
  formatDateTime,
  generateIdempotencyKey,
  getStatusBadgeClass
} from '../utils/formatters';
import { downloadDemoReceipt } from '../utils/pdfReceipt';

const PAYMENT_METHODS = [
  {
    id: 'UPI',
    title: 'UPI (Simulated)',
    desc: 'Simulates instant UPI app approval. No UPI ID or PIN collected.'
  },
  {
    id: 'Debit Card',
    title: 'Debit Card (Simulated)',
    desc: 'Simulates debit card checkout. No card number or CVV collected.'
  },
  {
    id: 'Credit Card',
    title: 'Credit Card (Simulated)',
    desc: 'Simulates credit card checkout. No card details or OTP collected.'
  },
  {
    id: 'Net Banking',
    title: 'Net Banking (Simulated)',
    desc: 'Simulates online bank transfer. No login credentials collected.'
  }
];

const SAMPLE_IDS = ['DEMO10001', 'DEMO10002', 'DEMO10003'];

export default function PayTaxPage() {
  const [searchParams] = useSearchParams();
  const initialPropId = searchParams.get('propertyId') || '';

  const [searchInput, setSearchInput] = useState(initialPropId);
  const [loadingProp, setLoadingProp] = useState(false);
  const [propError, setPropError] = useState('');
  const [property, setProperty] = useState(null);
  const [latestPayment, setLatestPayment] = useState(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [simulateOutcome, setSimulateOutcome] = useState('SUCCESS');
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [txResult, setTxResult] = useState(null);

  const [sampleProperties, setSampleProperties] = useState([]);

  async function loadSampleDirectory() {
    if (!isSupabaseConfigured || !supabase) return;
    const { data } = await supabase
      .from('properties')
      .select('property_id, outstanding_balance')
      .order('property_id', { ascending: true });
    if (data) setSampleProperties(data);
  }

  useEffect(() => {
    loadSampleDirectory();
  }, []);

  async function lookupProperty(targetId) {
    const cleanId = (targetId ?? searchInput).trim().toUpperCase();
    setPropError('');
    setSubmitError('');
    setTxResult(null);
    setCheckoutOpen(false);
    setProperty(null);
    setLatestPayment(null);

    if (!cleanId) {
      setPropError('Please enter a sample Property ID (e.g., DEMO10001).');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setPropError('Database is not configured. Connect Supabase environment variables first.');
      return;
    }

    setLoadingProp(true);
    try {
      const { data: propData, error } = await supabase
        .from('properties')
        .select('*')
        .ilike('property_id', cleanId)
        .maybeSingle();

      if (error) throw error;
      if (!propData) {
        setPropError(
          `Sample property "${cleanId}" was not found. Use DEMO10001, DEMO10002, or DEMO10003.`
        );
        return;
      }

      const { data: payRows } = await supabase
        .from('payments')
        .select('*')
        .eq('property_id', propData.property_id)
        .order('created_at', { ascending: false })
        .limit(1);

      setProperty(propData);
      setLatestPayment(payRows?.[0] || null);
      setSearchInput(propData.property_id);
      setIdempotencyKey(generateIdempotencyKey());
    } catch (err) {
      setPropError(err.message || 'Unable to fetch property details.');
    } finally {
      setLoadingProp(false);
    }
  }

  useEffect(() => {
    if (initialPropId) {
      lookupProperty(initialPropId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPropId]);

  async function handleConfirmPayment() {
    if (!property || submitting) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/.netlify/functions/process-demo-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.property_id,
          payment_method: paymentMethod,
          simulate_outcome: simulateOutcome,
          idempotency_key: idempotencyKey
        })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.ok) {
        setSubmitError(payload.message || 'Payment simulation could not be completed.');
        if (payload.property) {
          setProperty(payload.property);
        }
        return;
      }

      setProperty(payload.property);
      setLatestPayment(payload.payment);
      setTxResult(payload);
      setCheckoutOpen(false);
      loadSampleDirectory();
    } catch (err) {
      setSubmitError(
        err.message ||
          'Network error reaching demo payment processor. Ensure Netlify Functions are running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetry() {
    setTxResult(null);
    setSubmitError('');
    setIdempotencyKey(generateIdempotencyKey());
    setCheckoutOpen(true);
  }

  const propertyStatus = derivePropertyStatus(property, latestPayment);
  const hasOutstanding = property && Number(property.outstanding_balance) > 0;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Pay House Tax (Demo Mode)</h1>
          <p>
            Simulate an online house tax payment through our secure backend processor. No real
            money or financial credentials are ever collected.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="alert alert-warning">
            <strong>DEMONSTRATION MODE ONLY:</strong> Do not enter real card numbers, CVVs, UPI
            PINs, or banking passwords. This simulated checkout updates only sample project records
            in Supabase via a secure Netlify Function.
          </div>

          {/* Step 1: Search Sample Property */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>
              Step 1: Search Sample Property ID
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupProperty(searchInput);
              }}
              className="search-bar"
            >
              <input
                type="text"
                className="form-input"
                placeholder="Enter Sample Property ID (e.g., DEMO10001)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={loadingProp}>
                {loadingProp ? 'Loading...' : 'Find Property'}
              </button>
            </form>
            <div className="sample-chips">
              <span>Sample IDs:</span>
              {(sampleProperties.length > 0
                ? sampleProperties
                : SAMPLE_IDS.map((id) => ({ property_id: id, outstanding_balance: null }))
              ).map((item) => (
                <button
                  key={item.property_id}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setSearchInput(item.property_id);
                    lookupProperty(item.property_id);
                  }}
                >
                  {item.property_id}
                  {item.outstanding_balance !== null
                    ? Number(item.outstanding_balance) > 0
                      ? ` (${formatCurrency(item.outstanding_balance)} due)`
                      : ' (Paid)'
                    : ''}
                </button>
              ))}
            </div>
            {sampleProperties.length > 0 &&
              sampleProperties.every((item) => Number(item.outstanding_balance) <= 0) && (
                <div className="alert alert-info" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
                  All sample properties currently show ₹0.00 balance. To run another live payment
                  demonstration, sign in to the{' '}
                  <Link to="/admin" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                    Admin Dashboard
                  </Link>{' '}
                  and click <strong>Reset All Sample Balances</strong> or add a new sample property.
                </div>
              )}
          </div>

          {loadingProp && (
            <div className="spinner-wrap" style={{ marginBottom: '1rem' }}>
              <span className="spinner" />
              <span>Loading sample property details...</span>
            </div>
          )}

          {propError && <div className="alert alert-danger">{propError}</div>}

          {/* Step 2: Property Details & Pay Now */}
          {property && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                    Step 2: Sample Property Summary
                  </h2>
                  <span className="badge badge-demo">SAMPLE DATA</span>
                </div>
                <span className={getStatusBadgeClass(propertyStatus)}>{propertyStatus}</span>
              </div>

              <div className="kv-grid">
                <div className="kv-item">
                  <div className="kv-label">Property ID</div>
                  <div className="kv-value">{property.property_id}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Owner Name</div>
                  <div className="kv-value">{property.owner_name}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Assessment Year</div>
                  <div className="kv-value">{property.assessment_year}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Total Sample Tax</div>
                  <div className="kv-value">{formatCurrency(property.total_tax)}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Amount Already Paid</div>
                  <div className="kv-value">{formatCurrency(property.amount_paid)}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Outstanding Sample Tax</div>
                  <div
                    className="kv-value"
                    style={{ color: hasOutstanding ? 'var(--red-700)' : 'var(--green-700)' }}
                  >
                    {formatCurrency(property.outstanding_balance)}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.25rem' }}>
                {hasOutstanding ? (
                  !checkoutOpen && !txResult && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setIdempotencyKey(generateIdempotencyKey());
                        setCheckoutOpen(true);
                      }}
                    >
                      Pay Now ({formatCurrency(property.outstanding_balance)} Demo)
                    </button>
                  )
                ) : (
                  <div className="alert alert-success" style={{ marginBottom: 0 }}>
                    <strong>Sample Tax Already Paid:</strong> Outstanding balance is ₹0.00.
                    Duplicate payment is prevented automatically.{' '}
                    <Link
                      to={`/payment-history?propertyId=${property.property_id}`}
                      style={{ textDecoration: 'underline', fontWeight: 700 }}
                    >
                      View Payment History &amp; Download Receipt
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Demo Payment Screen */}
          {property && hasOutstanding && checkoutOpen && (
            <div className="card" style={{ borderColor: 'var(--blue-600)', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                  Step 3: Demo Payment Method &amp; Transaction Summary
                </h2>
                <span className="badge badge-demo">NO REAL MONEY COLLECTED</span>
              </div>

              <div className="form-group">
                <label className="form-label">Select Simulated Payment Method</label>
                <div className="method-grid">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`method-card ${paymentMethod === m.id ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod(m.id)}
                    >
                      <div className="method-card-title">{m.title}</div>
                      <div className="method-card-desc">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="alert alert-info" style={{ fontSize: '0.88rem' }}>
                <strong>Privacy &amp; Security Notice:</strong> Because this is an educational
                demonstration, no card numbers, CVVs, UPI PINs, or bank passwords are asked or
                stored.
              </div>

              <div className="form-group">
                <label className="form-label">Demo Testing Simulation Option</label>
                <div className="radio-group">
                  <label className={`radio-option ${simulateOutcome === 'SUCCESS' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="simulateOutcome"
                      value="SUCCESS"
                      checked={simulateOutcome === 'SUCCESS'}
                      onChange={() => setSimulateOutcome('SUCCESS')}
                    />
                    <span>Simulate Successful Payment</span>
                  </label>
                  <label className={`radio-option ${simulateOutcome === 'FAILED' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="simulateOutcome"
                      value="FAILED"
                      checked={simulateOutcome === 'FAILED'}
                      onChange={() => setSimulateOutcome('FAILED')}
                    />
                    <span>Simulate Failed Payment</span>
                  </label>
                </div>
              </div>

              {/* Transaction Summary */}
              <div
                style={{
                  background: 'var(--slate-50)',
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1rem',
                  marginBottom: '1.25rem'
                }}
              >
                <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Transaction Summary</h3>
                <div className="kv-grid">
                  <div className="kv-item">
                    <div className="kv-label">Property ID</div>
                    <div className="kv-value">{property.property_id}</div>
                  </div>
                  <div className="kv-item">
                    <div className="kv-label">Owner Name</div>
                    <div className="kv-value">{property.owner_name}</div>
                  </div>
                  <div className="kv-item">
                    <div className="kv-label">Tax Amount (Demo)</div>
                    <div className="kv-value">{formatCurrency(property.outstanding_balance)}</div>
                  </div>
                  <div className="kv-item">
                    <div className="kv-label">Payment Method</div>
                    <div className="kv-value">{paymentMethod}</div>
                  </div>
                </div>
              </div>

              {submitError && <div className="alert alert-danger">{submitError}</div>}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className={simulateOutcome === 'SUCCESS' ? 'btn btn-success' : 'btn btn-danger'}
                  disabled={submitting}
                  onClick={handleConfirmPayment}
                >
                  {submitting
                    ? 'Processing via Backend...'
                    : `Confirm Payment (${
                        simulateOutcome === 'SUCCESS'
                          ? 'Simulate Successful Payment'
                          : 'Simulate Failed Payment'
                      })`}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={submitting}
                  onClick={() => setCheckoutOpen(false)}
                >
                  Cancel
                </button>
                {submitting && (
                  <span className="spinner-wrap">
                    <span className="spinner" />
                    <span>Updating Supabase securely...</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Payment Result */}
          {txResult && txResult.payment && (
            <div
              className="card"
              style={{
                borderColor:
                  txResult.payment.payment_status === 'SUCCESSFUL' ? '#16a34a' : '#dc2626'
              }}
            >
              {txResult.payment.payment_status === 'SUCCESSFUL' ? (
                <div className="alert alert-success">
                  <strong>Demo Payment Successful!</strong> Your simulated transaction has been
                  verified and saved in Supabase, and the sample property&apos;s outstanding balance
                  is now {formatCurrency(txResult.property?.outstanding_balance ?? 0)}.
                </div>
              ) : (
                <div className="alert alert-danger">
                  <strong>Demo Payment Failed (Simulated):</strong> The simulated payment did not
                  succeed. As expected, your sample property&apos;s outstanding balance remains{' '}
                  {formatCurrency(txResult.property?.outstanding_balance)}. You may retry below.
                </div>
              )}

              <div className="kv-grid" style={{ marginBottom: '1.25rem' }}>
                <div className="kv-item">
                  <div className="kv-label">Transaction ID</div>
                  <div className="kv-value">{txResult.payment.transaction_id}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Property ID</div>
                  <div className="kv-value">{txResult.payment.property_id}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Amount</div>
                  <div className="kv-value">{formatCurrency(txResult.payment.amount)}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Payment Method</div>
                  <div className="kv-value">{txResult.payment.payment_method}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Date &amp; Time</div>
                  <div className="kv-value">
                    {formatDateTime(txResult.payment.transaction_date).full}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Payment Status</div>
                  <div className="kv-value">
                    <span className={getStatusBadgeClass(txResult.payment.payment_status)}>
                      {txResult.payment.payment_status}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {txResult.payment.payment_status === 'SUCCESSFUL' ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        downloadDemoReceipt({
                          payment: txResult.payment,
                          property: txResult.property
                        })
                      }
                    >
                      Download Demo PDF Receipt
                    </button>
                    <Link
                      to={`/payment-history?propertyId=${txResult.payment.property_id}`}
                      className="btn btn-secondary"
                    >
                      View Payment History
                    </Link>
                    <Link
                      to={`/payment-status?query=${txResult.payment.transaction_id}`}
                      className="btn btn-secondary"
                    >
                      Track Payment Status
                    </Link>
                  </>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={handleRetry}>
                    Retry Demo Payment
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
