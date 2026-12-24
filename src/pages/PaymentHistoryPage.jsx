import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { formatCurrency, formatDateTime, getStatusBadgeClass } from '../utils/formatters';
import { downloadDemoReceipt } from '../utils/pdfReceipt';

const PROPERTY_FILTERS = ['ALL', 'DEMO10001', 'DEMO10002', 'DEMO10003'];

export default function PaymentHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProp = searchParams.get('propertyId')?.toUpperCase() || 'ALL';

  const [selectedProp, setSelectedProp] = useState(initialProp);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [propertiesMap, setPropertiesMap] = useState({});
  const filterOptions = ['ALL', ...Object.keys(propertiesMap).sort()];

  async function loadHistory(filterProp) {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data: propsData, error: propsErr } = await supabase.from('properties').select('*');
      if (propsErr) throw propsErr;

      const map = {};
      (propsData || []).forEach((p) => {
        map[p.property_id] = p;
      });
      setPropertiesMap(map);

      let query = supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      if (filterProp && filterProp !== 'ALL') {
        query = query.eq('property_id', filterProp);
      }

      const { data: payData, error: payErr } = await query;
      if (payErr) throw payErr;

      setTransactions(payData || []);
    } catch (err) {
      setError(err.message || 'Unable to load payment history.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory(selectedProp);
  }, [selectedProp]);

  function handleSelectFilter(propId) {
    setSelectedProp(propId);
    if (propId === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ propertyId: propId });
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Payment History (Demo Transactions)</h1>
          <p>
            View persistent demonstration transactions saved in Supabase across devices and
            download demo PDF receipts for successful payments.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="alert alert-info">
            <strong>Persistent Demo History:</strong> All transactions below are stored in
            Supabase and remain available across page refreshes and different devices. Receipts are
            marked <em>DEMO RECEIPT – NOT VALID FOR ACTUAL TAX PAYMENT</em>.
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.9rem', marginRight: '0.25rem' }}>
                  Filter by Sample Property:
                </strong>
                {filterOptions.map((prop) => (
                  <button
                    key={prop}
                    type="button"
                    className={`btn btn-sm ${
                      selectedProp === prop ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleSelectFilter(prop)}
                  >
                    {prop === 'ALL' ? 'All Sample Properties' : prop}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadHistory(selectedProp)}
                disabled={loading}
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <div className="spinner-wrap">
              <span className="spinner" />
              <span>Loading payment history from Supabase...</span>
            </div>
          ) : transactions.length === 0 ? (
            <div className="card">
              <p style={{ margin: 0, color: 'var(--slate-600)' }}>
                No demonstration transactions found for{' '}
                <strong>{selectedProp === 'ALL' ? 'any sample property' : selectedProp}</strong>{' '}
                yet. Try simulating a payment on the Pay Tax page.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Property ID</th>
                    <th>Amount Paid</th>
                    <th>Payment Method</th>
                    <th>Payment Date</th>
                    <th>Payment Status</th>
                    <th>Receipt Download</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
                    const dt = formatDateTime(tx.transaction_date || tx.created_at);
                    return (
                      <tr key={tx.id}>
                        <td>
                          <strong>{tx.transaction_id}</strong>
                        </td>
                        <td>{tx.property_id}</td>
                        <td>{formatCurrency(tx.amount)}</td>
                        <td>{tx.payment_method}</td>
                        <td>{dt.full}</td>
                        <td>
                          <span className={getStatusBadgeClass(tx.payment_status)}>
                            {tx.payment_status}
                          </span>
                        </td>
                        <td>
                          {tx.payment_status === 'SUCCESSFUL' ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                downloadDemoReceipt({
                                  payment: tx,
                                  property: propertiesMap[tx.property_id]
                                })
                              }
                            >
                              Download PDF
                            </button>
                          ) : (
                            <span style={{ color: 'var(--slate-500)', fontSize: '0.82rem' }}>
                              Not available ({tx.payment_status})
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
