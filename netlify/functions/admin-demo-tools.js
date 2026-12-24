function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(payload)
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { ok: false, message: 'Method not allowed. Use POST.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const processorSecret = process.env.DEMO_PROCESSOR_SECRET;
  const anonJwt = process.env.SUPABASE_ANON_JWT;

  if (!supabaseUrl || !processorSecret || !anonJwt) {
    return jsonResponse(500, { ok: false, message: 'Admin tools backend is not configured.' });
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const userToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!userToken) {
    return jsonResponse(401, { ok: false, message: 'Missing administrator access token.' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { ok: false, message: 'Invalid JSON request body.' });
  }

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/admin-demo-tools`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${anonJwt}`,
        apikey: anonJwt,
        'x-processor-secret': processorSecret,
        'x-admin-token': userToken
      },
      body: JSON.stringify(body)
    });

    const payload = await res.json().catch(() => ({}));
    return jsonResponse(res.status, payload);
  } catch (err) {
    return jsonResponse(500, { ok: false, message: err?.message || 'Unexpected server error.' });
  }
}
