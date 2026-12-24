-- ============================================================================
-- BBMP House Tax Awareness Portal - Supabase Database Setup Script
-- RNS Institute of Technology (RNSIT) - Dept. of ECE - Semester III Project
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROPERTIES TABLE (Sample Demo Property Records Only)
-- ----------------------------------------------------------------------------
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  property_id text unique not null,
  owner_name text not null,
  assessment_year text not null,
  total_tax numeric(10, 2) not null check (total_tax >= 0),
  amount_paid numeric(10, 2) not null default 0 check (amount_paid >= 0),
  outstanding_balance numeric(10, 2) not null check (outstanding_balance >= 0),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. PAYMENTS TABLE (Demo Transactions Only)
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  transaction_id text unique not null,
  idempotency_key text unique not null,
  property_id text not null references public.properties(property_id) on update cascade on delete restrict,
  amount numeric(10, 2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('UPI', 'Debit Card', 'Credit Card', 'Net Banking')),
  payment_status text not null check (payment_status in ('SUCCESSFUL', 'PENDING', 'FAILED')),
  transaction_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_property_id on public.payments(property_id);
create index if not exists idx_payments_transaction_id on public.payments(transaction_id);
create index if not exists idx_payments_created_at on public.payments(created_at desc);

-- ----------------------------------------------------------------------------
-- 3. SURVEY RESPONSES TABLE (House Tax Awareness Gap Survey)
-- ----------------------------------------------------------------------------
create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  awareness text not null check (char_length(trim(awareness)) > 0),
  payment_knowledge text not null check (char_length(trim(payment_knowledge)) > 0),
  online_payment_experience text not null check (char_length(trim(online_payment_experience)) > 0),
  preferred_payment_method text not null check (preferred_payment_method in ('Online', 'Offline')),
  due_date_awareness text not null check (char_length(trim(due_date_awareness)) > 0),
  penalty_awareness text not null check (char_length(trim(penalty_awareness)) > 0),
  difficulties text not null check (char_length(trim(difficulties)) > 0),
  additional_feedback text default '',
  interested_in_learning text not null check (char_length(trim(interested_in_learning)) > 0),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. ADMIN USERS TABLE (Role-Based Access Control)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. SEED SAMPLE PROPERTY DATA (Safe to re-run)
-- ----------------------------------------------------------------------------
insert into public.properties (property_id, owner_name, assessment_year, total_tax, amount_paid, outstanding_balance)
values
  ('DEMO10001', 'Rahul Kumar', '2026–27', 2500.00, 0.00, 2500.00),
  ('DEMO10002', 'Priya Sharma', '2026–27', 3200.00, 0.00, 3200.00),
  ('DEMO10003', 'Arjun Kumar', '2026–27', 1800.00, 0.00, 1800.00)
on conflict (property_id) do nothing;

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.properties enable row level security;
alter table public.payments enable row level security;
alter table public.survey_responses enable row level security;
alter table public.admin_users enable row level security;

-- Properties: Public read-only access for sample property lookup; no direct client writes
drop policy if exists "Allow public read properties" on public.properties;
create policy "Allow public read properties"
  on public.properties
  for select
  to anon, authenticated
  using (true);

-- Payments: Public read-only access for status tracking & history; no direct client inserts/updates
drop policy if exists "Allow public read payments" on public.payments;
create policy "Allow public read payments"
  on public.payments
  for select
  to anon, authenticated
  using (true);

-- Survey Responses: Anyone can submit a validated response; only authorized admins can read all responses
drop policy if exists "Allow public insert survey" on public.survey_responses;
create policy "Allow public insert survey"
  on public.survey_responses
  for insert
  to anon, authenticated
  with check (
    char_length(trim(awareness)) > 0
    and char_length(trim(payment_knowledge)) > 0
    and char_length(trim(online_payment_experience)) > 0
    and preferred_payment_method in ('Online', 'Offline')
    and char_length(trim(due_date_awareness)) > 0
    and char_length(trim(penalty_awareness)) > 0
    and char_length(trim(difficulties)) > 0
    and char_length(trim(interested_in_learning)) > 0
  );

drop policy if exists "Allow admin read survey" on public.survey_responses;
create policy "Allow admin read survey"
  on public.survey_responses
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.id = (select auth.uid()) and au.role = 'admin'
    )
  );

-- Admin Users: Authenticated users can check their own admin membership
drop policy if exists "Allow user check own admin row" on public.admin_users;
create policy "Allow user check own admin row"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- ----------------------------------------------------------------------------
-- 7. SERVER-SIDE ATOMIC PAYMENT PROCESSING FUNCTION
-- Only callable by service_role from Netlify Functions (never by frontend)
-- ----------------------------------------------------------------------------
create or replace function public.process_demo_payment(
  p_property_id text,
  p_payment_method text,
  p_simulate_outcome text,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prop public.properties%rowtype;
  v_existing public.payments%rowtype;
  v_new_payment public.payments%rowtype;
  v_txn_id text;
  v_now timestamptz := now();
  v_status text;
begin
  -- Validate inputs
  if p_property_id is null or char_length(trim(p_property_id)) = 0 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Property ID is required.');
  end if;

  if p_payment_method not in ('UPI', 'Debit Card', 'Credit Card', 'Net Banking') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_METHOD', 'message', 'Invalid payment method.');
  end if;

  if p_simulate_outcome not in ('SUCCESS', 'FAILED') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_OUTCOME', 'message', 'Invalid simulation outcome.');
  end if;

  if p_idempotency_key is null or char_length(trim(p_idempotency_key)) < 8 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_KEY', 'message', 'Valid idempotency key is required.');
  end if;

  -- Check duplicate submission using idempotency key
  select * into v_existing
  from public.payments
  where idempotency_key = p_idempotency_key;

  if found then
    select * into v_prop from public.properties where property_id = v_existing.property_id;
    return jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'message', 'Duplicate request prevented. Returning existing transaction record.',
      'payment', to_jsonb(v_existing),
      'property', to_jsonb(v_prop)
    );
  end if;

  -- Lock the property row to prevent concurrent double-payments
  select * into v_prop
  from public.properties
  where upper(property_id) = upper(trim(p_property_id))
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Sample property not found.');
  end if;

  if v_prop.outstanding_balance <= 0 then
    return jsonb_build_object(
      'ok', false,
      'code', 'ALREADY_PAID',
      'message', 'No outstanding balance remains for this sample property. Duplicate payment prevented.',
      'property', to_jsonb(v_prop)
    );
  end if;

  -- Generate unique demo transaction ID
  v_txn_id := 'DEMO-' || to_char(v_now, 'YYYYMMDDHH24MISS') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
  v_status := case when p_simulate_outcome = 'SUCCESS' then 'SUCCESSFUL' else 'FAILED' end;

  insert into public.payments (
    transaction_id,
    idempotency_key,
    property_id,
    amount,
    payment_method,
    payment_status,
    transaction_date
  ) values (
    v_txn_id,
    p_idempotency_key,
    v_prop.property_id,
    v_prop.outstanding_balance,
    p_payment_method,
    v_status,
    v_now
  )
  returning * into v_new_payment;

  if v_status = 'SUCCESSFUL' then
    update public.properties
    set
      amount_paid = total_tax,
      outstanding_balance = 0.00
    where id = v_prop.id
    returning * into v_prop;
  end if;

  return jsonb_build_object(
    'ok', true,
    'duplicate', false,
    'message', case when v_status = 'SUCCESSFUL'
      then 'Demo payment processed successfully.'
      else 'Demo payment failed as simulated. Outstanding balance remains unchanged.'
    end,
    'payment', to_jsonb(v_new_payment),
    'property', to_jsonb(v_prop)
  );
end;
$$;

-- Restrict RPC execution strictly to service_role (Netlify Functions)
revoke all on function public.process_demo_payment(text, text, text, text) from public, anon, authenticated;
grant execute on function public.process_demo_payment(text, text, text, text) to service_role;
