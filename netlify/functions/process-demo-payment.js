import { createClient } from '@supabase/supabase-js';

const ALLOWED_METHODS = ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'];
const ALLOWED_OUTCOMES = ['SUCCESS', 'FAILED'];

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
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const processorSecret = process.env.DEMO_PROCESSOR_SECRET;
  const anonJwt = process.env.SUPABASE_ANON_JWT;

  if (!supabaseUrl || (!serviceRoleKey && (!processorSecret || !anonJwt))) {
    return jsonResponse(500, {
      ok: false,
      code: 'CONFIG_MISSING',
      message: 'Server payment processor is not configured. Missing Supabase environment variables.'
    });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { ok: false, code: 'INVALID_JSON', message: 'Invalid JSON request body.' });
  }

  const propertyId = typeof body.property_id === 'string' ? body.property_id.trim().toUpperCase() : '';
  const paymentMethod = typeof body.payment_method === 'string' ? body.payment_method.trim() : '';
  const simulateOutcome = typeof body.simulate_outcome === 'string' ? body.simulate_outcome.trim().toUpperCase() : '';
  const idempotencyKey = typeof body.idempotency_key === 'string' ? body.idempotency_key.trim() : '';

  // Reject any sensitive financial fields if accidentally passed
  const forbiddenFields = ['card_number', 'cardNumber', 'cvv', 'pin', 'upi_pin', 'upiPin', 'password'];
  for (const field of forbiddenFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      return jsonResponse(400, {
        ok: false,
        code: 'SENSITIVE_DATA_REJECTED',
        message: 'Demo mode must never receive card numbers, CVVs, UPI PINs, or banking credentials.'
      });
    }
  }

  if (!propertyId) {
    return jsonResponse(400, { ok: false, code: 'INVALID_INPUT', message: 'Property ID is required.' });
  }
  if (!ALLOWED_METHODS.includes(paymentMethod)) {
    return jsonResponse(400, { ok: false, code: 'INVALID_METHOD', message: 'Select a valid simulated payment method.' });
  }
  if (!ALLOWED_OUTCOMES.includes(simulateOutcome)) {
    return jsonResponse(400, { ok: false, code: 'INVALID_OUTCOME', message: 'Simulation outcome must be SUCCESS or FAILED.' });
  }
  if (!idempotencyKey || idempotencyKey.length < 8 || idempotencyKey.length > 120) {
    return jsonResponse(400, { ok: false, code: 'INVALID_KEY', message: 'Valid idempotency key is required.' });
  }

  try {
    if (serviceRoleKey) {
      const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false }
      });

      const { data, error } = await supabaseAdmin.rpc('process_demo_payment', {
        p_property_id: propertyId,
        p_payment_method: paymentMethod,
        p_simulate_outcome: simulateOutcome,
        p_idempotency_key: idempotencyKey
      });

      if (error) {
        return jsonResponse(500, {
          ok: false,
          code: 'DB_ERROR',
          message: error.message || 'Database error while processing demo payment.'
        });
      }

      if (!data || data.ok === false) {
        const code = data?.code || 'PROCESSING_ERROR';
        const status = code === 'NOT_FOUND' ? 404 : code === 'ALREADY_PAID' ? 409 : 400;
        return jsonResponse(status, {
          ok: false,
          code,
          message: data?.message || 'Unable to process demo payment.',
          property: data?.property || null
        });
      }

      return jsonResponse(200, {
        ok: true,
        demo_mode: true,
        duplicate: Boolean(data.duplicate),
        message: data.message,
        payment: data.payment,
        property: data.property
      });
    }

    // Authenticated server-to-server call to Supabase Edge Function
    const edgeRes = await fetch(`${supabaseUrl}/functions/v1/process-demo-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${anonJwt}`,
        apikey: anonJwt,
        'x-processor-secret': processorSecret
      },
      body: JSON.stringify({
        property_id: propertyId,
        payment_method: paymentMethod,
        simulate_outcome: simulateOutcome,
        idempotency_key: idempotencyKey
      })
    });

    const edgePayload = await edgeRes.json().catch(() => ({}));
    return jsonResponse(edgeRes.status, edgePayload);
  } catch (err) {
    return jsonResponse(500, {
      ok: false,
      code: 'SERVER_ERROR',
      message: err?.message || 'Unexpected server error.'
    });
  }
}
