import React, { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { formatCurrency, formatDateTime, getStatusBadgeClass } from '../utils/formatters';

function BarChartCard({ title, items }) {
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="card">
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>{title}</h3>
      {items.length === 0 ? (
        <p style={{ color: 'var(--slate-500)', margin: 0 }}>No data recorded yet.</p>
      ) : (
        items.map((item) => {
          const pct = Math.round((item.count / maxVal) * 100);
          return (
            <div key={item.label} className="chart-row">
              <div className="chart-row-head">
                <span>{item.label}</span>
                <span>{item.count}</span>
              </div>
              <div className="chart-track">
                <div
                  className="chart-fill"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: item.color || 'var(--blue-600)'
                  }}
                />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [properties, setProperties] = useState([]);
  const [payments, setPayments] = useState([]);
  const [surveys, setSurveys] = useState([]);

  async function verifyAdminSession(currentSession) {
    if (!currentSession || !supabase) {
      setSession(null);
      setIsAdmin(false);
      setCheckingAuth(false);
      return;
    }

    const { data: adminRow, error } = await supabase
      .from('admin_users')
      .select('id, email, role')
      .eq('id', currentSession.user.id)
      .maybeSingle();

    if (error || !adminRow || adminRow.role !== 'admin') {
      await supabase.auth.signOut();
      setSession(null);
      setIsAdmin(false);
      setAuthError('Access denied: this account is not authorized as an administrator.');
      setCheckingAuth(false);
      return;
    }

    setSession(currentSession);
    setIsAdmin(true);
    setCheckingAuth(false);
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      verifyAdminSession(data.session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      verifyAdminSession(nextSession);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  async function fetchDashboardData() {
    if (!supabase || !isAdmin) return;
    setDataLoading(true);
    setDataError('');
    try {
      const [propRes, payRes, survRes] = await Promise.all([
        supabase.from('properties').select('*').order('property_id', { ascending: true }),
        supabase.from('payments').select('*').order('created_at', { ascending: false }),
        supabase.from('survey_responses').select('*').order('created_at', { ascending: false })
      ]);

      if (propRes.error) throw propRes.error;
      if (payRes.error) throw payRes.error;
      if (survRes.error) throw survRes.error;

      setProperties(propRes.data || []);
      setPayments(payRes.data || []);
      setSurveys(survRes.data || []);
    } catch (err) {
      setDataError(err.message || 'Failed to load administrator dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      fetchDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    if (!isSupabaseConfigured || !supabase) {
      setAuthError('Supabase is not configured yet.');
      return;
    }
    if (!email.trim() || !password) {
      setAuthError('Enter both administrator email and password.');
      return;
    }

    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (error) throw error;
    } catch (err) {
      setAuthError(err.message || 'Invalid administrator credentials.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
    setProperties([]);
    setPayments([]);
    setSurveys([]);
  }

  const stats = useMemo(() => {
    const successful = payments.filter((p) => p.payment_status === 'SUCCESSFUL');
    const failed = payments.filter((p) => p.payment_status === 'FAILED');
    const pending = payments.filter((p) => p.payment_status === 'PENDING');
    const totalCollected = successful.reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const onlinePref = surveys.filter((s) => s.preferred_payment_method === 'Online').length;
    const offlinePref = surveys.filter((s) => s.preferred_payment_method === 'Offline').length;
    const awareYes = surveys.filter((s) => s.awareness === 'Yes').length;
    const awareNo = surveys.filter((s) => s.awareness === 'No').length;
    const awareSomewhat = surveys.filter((s) => s.awareness === 'Somewhat').length;
    const paidOnlineYes = surveys.filter((s) => s.online_payment_experience === 'Yes').length;
    const paidOnlineNo = surveys.filter((s) => s.online_payment_experience === 'No').length;

    return {
      totalProperties: properties.length,
      totalTransactions: payments.length,
      successfulCount: successful.length,
      failedCount: failed.length,
      pendingCount: pending.length,
      totalCollected,
      totalSurveys: surveys.length,
      txChart: [
        { label: 'Successful', count: successful.length, color: '#16a34a' },
        { label: 'Failed', count: failed.length, color: '#dc2626' },
        { label: 'Pending', count: pending.length, color: '#d97706' }
      ],
      preferenceChart: [
        { label: 'Prefer Online', count: onlinePref, color: '#2563eb' },
        { label: 'Prefer Offline', count: offlinePref, color: '#64748b' },
        { label: 'Paid Online Before (Yes)', count: paidOnlineYes, color: '#16a34a' },
        { label: 'Paid Online Before (No)', count: paidOnlineNo, color: '#d97706' }
      ],
      awarenessChart: [
        { label: 'Aware (Yes)', count: awareYes, color: '#16a34a' },
        { label: 'Aware (Somewhat)', count: awareSomewhat, color: '#d97706' },
        { label: 'Aware (No)', count: awareNo, color: '#dc2626' }
      ]
    };
  }, [properties, payments, surveys]);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Admin Dashboard</h1>
          <p>
            Protected administrator portal displaying real-time statistics from Supabase sample
            properties, demo transactions, and awareness survey responses.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {checkingAuth ? (
            <div className="spinner-wrap">
              <span className="spinner" />
              <span>Verifying administrator session...</span>
            </div>
          ) : !isAdmin ? (
            <div className="card" style={{ maxWidth: '460px', margin: '0 auto' }}>
              <h2 style={{ marginTop: 0 }}>Administrator Login</h2>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
                Sign in with an authorized Supabase administrator account registered in the{' '}
                <code>admin_users</code> table.
              </p>

              {authError && <div className="alert alert-danger">{authError}</div>}

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="admin-email" className="form-label">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="admin-password" className="form-label">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    className="form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={authLoading}>
                  {authLoading ? 'Signing in...' : 'Sign In as Admin'}
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div
                className="card"
                style={{
                  marginBottom: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem'
                }}
              >
                <div>
                  <span className="badge badge-success" style={{ marginBottom: '0.35rem' }}>
                    AUTHENTICATED ADMIN
                  </span>
                  <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>
                    Signed in as: {session?.user?.email}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={fetchDashboardData}
                    disabled={dataLoading}
                  >
                    ↻ Refresh Records
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              </div>

              {dataError && <div className="alert alert-danger">{dataError}</div>}

              {dataLoading ? (
                <div className="spinner-wrap">
                  <span className="spinner" />
                  <span>Loading live database metrics...</span>
                </div>
              ) : (
                <>
                  {/* Summary Metrics */}
                  <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
                    <div className="card">
                      <div className="kv-label">Total Sample Properties</div>
                      <div className="kv-value" style={{ fontSize: '1.6rem' }}>
                        {stats.totalProperties}
                      </div>
                    </div>
                    <div className="card">
                      <div className="kv-label">Total Demo Transactions</div>
                      <div className="kv-value" style={{ fontSize: '1.6rem' }}>
                        {stats.totalTransactions}
                      </div>
                    </div>
                    <div className="card">
                      <div className="kv-label">Successful Transactions</div>
                      <div className="kv-value" style={{ fontSize: '1.6rem', color: 'var(--green-700)' }}>
                        {stats.successfulCount}
                      </div>
                    </div>
                    <div className="card">
                      <div className="kv-label">Failed / Pending</div>
                      <div className="kv-value" style={{ fontSize: '1.6rem', color: 'var(--red-700)' }}>
                        {stats.failedCount} / {stats.pendingCount}
                      </div>
                    </div>
                    <div className="card">
                      <div className="kv-label">Demo Amount Collected</div>
                      <div className="kv-value" style={{ fontSize: '1.45rem', color: 'var(--blue-700)' }}>
                        {formatCurrency(stats.totalCollected)}
                      </div>
                    </div>
                    <div className="card">
                      <div className="kv-label">Total Survey Responses</div>
                      <div className="kv-value" style={{ fontSize: '1.6rem' }}>
                        {stats.totalSurveys}
                      </div>
                    </div>
                  </div>

                  {/* Charts */}
                  <div className="grid-3" style={{ marginBottom: '2rem' }}>
                    <BarChartCard title="Demo Transaction Breakdown" items={stats.txChart} />
                    <BarChartCard
                      title="Survey: Digital Payment Readiness"
                      items={stats.preferenceChart}
                    />
                    <BarChartCard title="Survey: Property Tax Awareness" items={stats.awarenessChart} />
                  </div>

                  {/* Table 1: Property Records */}
                  <div className="card" style={{ marginBottom: '1.75rem' }}>
                    <h3 style={{ marginTop: 0 }}>1. Sample Property Records</h3>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Property ID</th>
                            <th>Owner Name</th>
                            <th>Assessment Year</th>
                            <th>Total Tax</th>
                            <th>Amount Paid</th>
                            <th>Outstanding Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {properties.map((p) => (
                            <tr key={p.id}>
                              <td><strong>{p.property_id}</strong></td>
                              <td>{p.owner_name}</td>
                              <td>{p.assessment_year}</td>
                              <td>{formatCurrency(p.total_tax)}</td>
                              <td>{formatCurrency(p.amount_paid)}</td>
                              <td>{formatCurrency(p.outstanding_balance)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Table 2: Payment Transactions */}
                  <div className="card" style={{ marginBottom: '1.75rem' }}>
                    <h3 style={{ marginTop: 0 }}>2. Demo Payment Transactions</h3>
                    {payments.length === 0 ? (
                      <p style={{ margin: 0, color: 'var(--slate-600)' }}>
                        No demo payment transactions recorded yet.
                      </p>
                    ) : (
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Transaction ID</th>
                              <th>Property ID</th>
                              <th>Amount</th>
                              <th>Method</th>
                              <th>Status</th>
                              <th>Date &amp; Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payments.map((tx) => (
                              <tr key={tx.id}>
                                <td><strong>{tx.transaction_id}</strong></td>
                                <td>{tx.property_id}</td>
                                <td>{formatCurrency(tx.amount)}</td>
                                <td>{tx.payment_method}</td>
                                <td>
                                  <span className={getStatusBadgeClass(tx.payment_status)}>
                                    {tx.payment_status}
                                  </span>
                                </td>
                                <td>{formatDateTime(tx.transaction_date || tx.created_at).full}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Table 3: Survey Responses */}
                  <div className="card">
                    <h3 style={{ marginTop: 0 }}>3. House Tax Awareness Gap Survey Responses</h3>
                    {surveys.length === 0 ? (
                      <p style={{ margin: 0, color: 'var(--slate-600)' }}>
                        No survey responses submitted yet.
                      </p>
                    ) : (
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Submitted</th>
                              <th>Aware</th>
                              <th>Knows How</th>
                              <th>Paid Online</th>
                              <th>Prefers</th>
                              <th>Due Dates</th>
                              <th>Penalties</th>
                              <th>Difficulty</th>
                              <th>Wants to Learn</th>
                            </tr>
                          </thead>
                          <tbody>
                            {surveys.map((s) => (
                              <tr key={s.id}>
                                <td>{formatDateTime(s.created_at).full}</td>
                                <td>{s.awareness}</td>
                                <td>{s.payment_knowledge}</td>
                                <td>{s.online_payment_experience}</td>
                                <td>{s.preferred_payment_method}</td>
                                <td>{s.due_date_awareness}</td>
                                <td>{s.penalty_awareness}</td>
                                <td>{s.difficulties}</td>
                                <td>{s.interested_in_learning}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
