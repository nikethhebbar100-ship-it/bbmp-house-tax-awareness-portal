import React from 'react';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export default function SetupWarning() {
  if (isSupabaseConfigured) return null;

  return (
    <div className="container" style={{ marginTop: '1rem' }}>
      <div className="alert alert-warning" role="alert">
        <strong>Supabase Configuration Needed:</strong> Environment variables{' '}
        <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are not configured yet.
        Database features (property search, demo payment, payment history, survey, and admin login)
        require connecting your Supabase project.
      </div>
    </div>
  );
}
