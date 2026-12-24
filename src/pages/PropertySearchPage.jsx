import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  derivePropertyStatus,
  formatCurrency,
  getStatusBadgeClass
} from '../utils/formatters';

const SAMPLE_IDS = ['DEMO10001', 'DEMO10002', 'DEMO10003'];

export default function PropertySearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [latestPayment, setLatestPayment] = useState(null);
  const [sampleList, setSampleList] = useState([]);

  useEffect(() => {
    async function loadSampleDirectory() {
      if (!isSupabaseConfigured || !supabase) {
        setListLoading(false);
        return;
      }
      setListLoading(true);
      const { data, error: fetchErr } = await supabase
        .from('properties')
        .select('*')
        .order('property_id', { ascending: true });
      if (!fetchErr && data) {
        setSampleList(data);
      }
      setListLoading(false);
    }
    loadSampleDirectory();
  }, []);

  async function searchProperty(targetId) {
    const cleanId = (targetId ?? query).trim().toUpperCase();
    setError('');
    setSelectedProperty(null);
    setLatestPayment(null);

    if (!cleanId) {
      setError('Please enter a sample Property ID or Assessment Number (e.g., DEMO10001).');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError('Database is not connected yet. Please configure Supabase environment variables.');
      return;
    }

    setLoading(true);
    try {
      const { data: propData, error: propErr } = await supabase
        .from('properties')
        .select('*')
        .ilike('property_id', cleanId)
        .maybeSingle();

      if (propErr) throw propErr;

      if (!propData) {
        setError(
          `No sample record found for "${cleanId}". Try one of the demonstration Property IDs: DEMO10001, DEMO10002, or DEMO10003.`
        );
        return;
      }

      const { data: payData } = await supabase
        .from('payments')
        .select('*')
        .eq('property_id', propData.property_id)
        .order('created_at', { ascending: false })
        .limit(1);

      setSelectedProperty(propData);
      setLatestPayment(payData?.[0] || null);
      setQuery(propData.property_id);
    } catch (err) {
      setError(err.message || 'Failed to fetch sample property record.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    searchProperty(query);
  }

  const computedStatus = derivePropertyStatus(selectedProperty, latestPayment);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Property Search (Sample Data)</h1>
          <p>
            Search demonstration property records by Property ID or Assessment Number to inspect
            sample tax details and outstanding balances.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="alert alert-warning">
            <strong>SAMPLE DATA NOTICE:</strong> All property records shown on this portal
            (DEMO10001, DEMO10002, DEMO10003) are fictional sample records for demonstration
            purposes only. These are <strong>not</strong> actual government property records.
          </div>

          <div className="card" style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>
              Search by Sample Property ID / Assessment Number
            </h2>
            <form onSubmit={handleSubmit} className="search-bar">
              <input
                type="text"
                className="form-input"
                placeholder="Enter Sample Property ID (e.g., DEMO10001)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Sample Property ID or Assessment Number"
              />
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Searching...' : 'Search Property'}
              </button>
            </form>

            <div className="sample-chips">
              <span>Quick test sample IDs:</span>
              {(sampleList.length > 0 ? sampleList.map((p) => p.property_id) : SAMPLE_IDS).map((id) => (
                <button
                  key={id}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setQuery(id);
                    searchProperty(id);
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
              <span>Fetching sample property record from Supabase...</span>
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {selectedProperty && (
            <div className="card" style={{ marginBottom: '2rem', borderColor: 'var(--blue-600)' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--blue-950)' }}>
                    Property Details: {selectedProperty.property_id}
                  </h2>
                  <span className="badge badge-demo">SAMPLE DATA</span>
                </div>
                <span className={getStatusBadgeClass(computedStatus)}>{computedStatus}</span>
              </div>

              <div className="kv-grid">
                <div className="kv-item">
                  <div className="kv-label">Property ID</div>
                  <div className="kv-value">{selectedProperty.property_id}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Owner Name (Sample)</div>
                  <div className="kv-value">{selectedProperty.owner_name}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Assessment Year</div>
                  <div className="kv-value">{selectedProperty.assessment_year}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Total Sample Tax</div>
                  <div className="kv-value">{formatCurrency(selectedProperty.total_tax)}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Amount Already Paid</div>
                  <div className="kv-value">{formatCurrency(selectedProperty.amount_paid)}</div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Outstanding Balance</div>
                  <div className="kv-value" style={{ color: Number(selectedProperty.outstanding_balance) > 0 ? 'var(--red-700)' : 'var(--green-700)' }}>
                    {formatCurrency(selectedProperty.outstanding_balance)}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="kv-label">Payment Status</div>
                  <div className="kv-value">
                    <span className={getStatusBadgeClass(computedStatus)}>{computedStatus}</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {Number(selectedProperty.outstanding_balance) > 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(`/pay-tax?propertyId=${selectedProperty.property_id}`)}
                  >
                    Pay Sample Tax (Demo) →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate(`/payment-history?propertyId=${selectedProperty.property_id}`)}
                  >
                    View Payment History &amp; Receipt →
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate(`/payment-status?query=${selectedProperty.property_id}`)}
                >
                  Check Payment Status
                </button>
              </div>
            </div>
          )}

          {/* Available Sample Property Directory */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Available Sample Property Records (SAMPLE DATA)</h3>
              <span className="badge badge-demo">DEMO RECORDS</span>
            </div>

            {listLoading ? (
              <div className="spinner-wrap">
                <span className="spinner" />
                <span>Loading sample records...</span>
              </div>
            ) : sampleList.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--slate-600)' }}>
                No sample records loaded yet. Ensure Supabase is configured and the SQL setup
                script has been executed.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Property ID</th>
                      <th>Owner Name</th>
                      <th>Assessment Year</th>
                      <th>Total Sample Tax</th>
                      <th>Already Paid</th>
                      <th>Outstanding Balance</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleList.map((prop) => (
                      <tr key={prop.id}>
                        <td><strong>{prop.property_id}</strong></td>
                        <td>{prop.owner_name}</td>
                        <td>{prop.assessment_year}</td>
                        <td>{formatCurrency(prop.total_tax)}</td>
                        <td>{formatCurrency(prop.amount_paid)}</td>
                        <td>{formatCurrency(prop.outstanding_balance)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setQuery(prop.property_id);
                              searchProperty(prop.property_id);
                            }}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
