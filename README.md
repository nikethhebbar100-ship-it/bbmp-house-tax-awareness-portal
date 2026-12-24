# BBMP House Tax Awareness Portal (Demo Mode)

**RNS Institute of Technology (RNSIT)**  
**Department:** Electronics and Communication Engineering  
**Academic Term:** Community Project – Semester III  
**Project Title:** House Tax Collection Through Digital Media  
**Proposed Topic:** Tax Awareness Gap Survey  

> **STUDENT COMMUNITY PROJECT – DEMO MODE**  
> This website is an educational student project. No actual property tax or money is collected. For genuine BBMP payments, visit [https://bbmptax.karnataka.gov.in/](https://bbmptax.karnataka.gov.in/).

---

## Project Structure

```text
├── netlify.toml
├── package.json
├── index.html
├── .env.example
├── supabase/
│   └── schema.sql
├── netlify/
│   └── functions/
│       ├── health.js
│       └── process-demo-payment.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/index.css
    ├── lib/supabaseClient.js
    ├── utils/
    │   ├── formatters.js
    │   └── pdfReceipt.js
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── OfficialPortalBanner.jsx
    │   └── SetupWarning.jsx
    └── pages/
        ├── HomePage.jsx
        ├── AboutTaxPage.jsx
        ├── PropertySearchPage.jsx
        ├── PayTaxPage.jsx
        ├── PaymentStatusPage.jsx
        ├── PaymentHistoryPage.jsx
        ├── SurveyPage.jsx
        ├── AboutUsPage.jsx
        └── AdminPage.jsx
```

---

## Step 1: Configure Supabase Database

1. Create a free project at [https://supabase.com/](https://supabase.com/).
2. Open **SQL Editor → New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and run it.
   - Creates tables: `properties`, `payments`, `survey_responses`, `admin_users`.
   - Seeds the 3 sample property records (`DEMO10001`, `DEMO10002`, `DEMO10003`).
   - Enables Row Level Security (RLS) policies.
   - Creates the server-side `process_demo_payment` PostgreSQL function restricted to `service_role`.
4. Create an Admin user:
   - Go to **Authentication → Users → Add User** (Email + Password, check **Auto Confirm User**).
   - Copy the new user's UUID and run in SQL Editor:
     ```sql
     insert into public.admin_users (id, email, role)
     values ('PASTE-USER-UUID-HERE', 'admin@yourdomain.com', 'admin');
     ```
5. Copy your project keys from **Project Settings → API**:
   - `Project URL`
   - `anon public` key
   - `service_role` secret key (keep secret — backend Netlify Functions only!)

---

## Step 2: Configure Environment Variables

For local development (`.env`) and Netlify (**Site configuration → Environment variables**):

| Variable | Where Used | Value |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend (Vite) | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend (Vite) | Your Supabase `anon public` key |
| `SUPABASE_URL` | Backend (Netlify Functions) | Your Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend (Netlify Functions ONLY) | Your Supabase `service_role` key |

---

## Step 3: Deploy Publicly on GitHub + Netlify

1. Push this repository to GitHub.
2. Log in to [https://app.netlify.com/](https://app.netlify.com/) → **Add new site → Import an existing project → GitHub**.
3. Select the repository (Netlify reads `netlify.toml` automatically: build command `npm run build`, publish dir `dist`, functions dir `netlify/functions`).
4. Add the 4 environment variables above in Netlify and deploy.
