import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  derivePropertyStatus,
  formatCurrency,
  formatDateTime,
  getStatusBadgeClass
} from '../utils/formatters';
import { downloadDemoReceipt } from '../utils/pdfReceipt';

export default function PaymentStatusPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleSearch(target) {
    const clean = (target ?? query).trim().toUpperCase();
    setError('');
    setResult(null);

    if (!clean) {
      setError('Enter a Sample Property ID (e.g., DEMO10001) or a Demo Transaction ID.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError('Database is not configured. Please connect Supabase environment variables.');
      return;
    }

    setLoading(true);
    try {
      // 1. Try matching Transaction ID first
      const { data: txMatch, error: txErr } = await supabase
        .from('payments')
        .select('*')
        .ilike('transaction_id', clean)
        .maybeSingle();

      if (txErr) throw txErr;

      if (txMatch) {
        const { data: propMatch } = await supabase
          .from('properties')
          .select('*')
          .eq('property_id', txMatch.property_id)
          .maybeSingle();

        setResult({
          mode: 'transaction',
          payment: txMatch,
          property: propMatch,
          status: txMatch.payment_status
        });
        return;
      }

      // 2. Otherwise try matching Property ID
      const { data: propData, error: propErr } = await supabase
        .from('properties')
        .select('*')
        .ilike('property_id', clean)
        .maybeSingle();

      if (propErr) throw propErr;

      if (!propData) {
        setError(
          `No sample property or demonstration transaction found for "${clean}".`
        );
        return;
      }

      const { data: latestRows, error: payErr } = await supabase
        .from('payments')
        .select('*')
        .eq('property_id', propData.property_id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (payErr) throw payErr;

      const latestPayment = latestRows?.[0] || null;
      const derived = derivePropertyStatus(propData, latestPayment);

      setResult({
        mode: 'property',
        payment: latestPayment,
        property: propData,
        status: derived
      });
    } catch (err) {
      setError(err.message || 'Failed to retrieve payment status.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const dt = formatDateTime(result?.payment?.transaction_date || result?.payment?.created_at);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Check Payment Status</h1>
          <p>
            Track demonstration transaction outcomes and updated sample outstanding balances
            directly from Supabase.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="alert alert-info">
            <strong>Demonstration Notice:</strong> All displayed transactions, statuses, and
            balances are demonstration records for educational use and do not represent official
            government tax payments.
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>
              Search by Property ID or Transaction ID
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch(query);
              }}
              className="search-bar"
            >
              <input
                type="text"
                className="form-input"
                placeholder="Enter Property ID (DEMO10001) or Transaction ID (DEMO-...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            <div className="sample-chips">
              <span>Sample Property IDs:</span>
              {['DEMO10001', 'DEMO10002', 'DEMO10003'].map((id) => (
                <button
                  key={id}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setQuery(id);
                    handleSearch(id);
                  }}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="spinner-wrap" style={{ marginBottom: '1rem' }}>
              <span className="spinner" />
              <span>Retrieving latest status from Supabase...</span>
            </div>
          )}

          {error && <div className="alert alert-danger">{error}</div>}

          {result && (
            <div className="card" style={{ borderColor: 'var(--blue-600)' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                    Payment Status Details
                  </h2>
                  <span className="badge badge-demo">DEMO TRANSACTION</span>
                </div>
                <span className={getStatusBadgeClass(result.status)}>{result.status}</span>
              </div>

              <div className="kv-grid">
                <div className="kv-item">
                  <div className="kv-label">Transaction ID</div>
                  <div className="kv-value">
                    {result.payment ? result.payment.transaction_id : 'No transaction yet'}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Property ID</div>
                  <div className="kv-value">
                    {result.property?.property_id || result.payment?.property_id}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Amount</div>
                  <div className="kv-value">
                    {result.payment
                      ? formatCurrency(result.payment.amount)
                      : formatCurrency(result.property?.total_tax)}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Payment Method</div>
                  <div className="kv-value">
                    {result.payment ? result.payment.payment_method : '—'}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Transaction Date</div>
                  <div className="kv-value">{result.payment ? dt.date : '—'}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Transaction Time</div>
                  <div className="kv-value">{result.payment ? dt.time : '—'}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Payment Status</div>
                  <div className="kv-value">
                    <span className={getStatusBadgeClass(result.status)}>{result.status}</span>
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Outstanding Balance</div>
                  <div
                    className="kv-value"
                    style={{
                      color:
                        Number(result.property?.outstanding_balance || 0) > 0
                          ? 'var(--red-700)'
                          : 'var(--green-700)'
                    }}
                  >
                    {formatCurrency(result.property?.outstanding_balance)}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {result.payment?.payment_status === 'SUCCESSFUL' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      downloadDemoReceipt({
                        payment: result.payment,
                        property: result.property
                      })
                    }
                  >
                    Download Demo PDF Receipt
                  </button>
                )}
                {Number(result.property?.outstanding_balance || 0) > 0 && (
                  <Link
                    to={`/pay-tax?propertyId=${result.property.property_id}`}
                    className="btn btn-primary"
                  >
                    Proceed to Pay Tax (Demo)
                  </Link>
                )}
                <Link
                  to={`/payment-history?propertyId=${result.property?.property_id || result.payment?.property_id}`}
                  className="btn btn-secondary"
                >
                  View Full Payment History
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
