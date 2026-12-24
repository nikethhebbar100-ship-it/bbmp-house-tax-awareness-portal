export async function handler() {
  const hasUrl = Boolean(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const hasServiceKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify({
      ok: true,
      service: 'bbmp-house-tax-awareness-portal-demo',
      demo_mode: true,
      backend_configured: hasUrl && hasServiceKey
    })
  };
}
