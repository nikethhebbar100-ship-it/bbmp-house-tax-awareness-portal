export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(num);
}

export function formatDateTime(isoString) {
  if (!isoString) return { date: '—', time: '—', full: '—' };
  const dateObj = new Date(isoString);
  if (Number.isNaN(dateObj.getTime())) return { date: '—', time: '—', full: '—' };

  const date = dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const time = dateObj.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  return { date, time, full: `${date}, ${time}` };
}

export function derivePropertyStatus(property, latestPayment) {
  if (!property) return 'NOT PAID';
  if (Number(property.outstanding_balance) <= 0 || Number(property.amount_paid) >= Number(property.total_tax)) {
    return 'SUCCESSFUL';
  }
  if (latestPayment?.payment_status === 'PENDING') {
    return 'PENDING';
  }
  if (latestPayment?.payment_status === 'FAILED' && Number(property.amount_paid) === 0) {
    return 'FAILED';
  }
  return 'NOT PAID';
}

export function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `demo-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'SUCCESSFUL':
      return 'badge badge-success';
    case 'PENDING':
      return 'badge badge-warning';
    case 'FAILED':
      return 'badge badge-danger';
    default:
      return 'badge badge-neutral';
  }
}
