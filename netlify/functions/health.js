export async function handler() {
  const hasUrl = Boolean(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const hasServiceKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const hasEdgeProcessor = Boolean(
    process.env.DEMO_PROCESSOR_SECRET && process.env.SUPABASE_ANON_JWT
  );

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify({
      ok: true,
      service: 'house-tax-awareness-portal-demo',
      demo_mode: true,
      backend_configured: hasUrl && (hasServiceKey || hasEdgeProcessor)
    })
  };
}
