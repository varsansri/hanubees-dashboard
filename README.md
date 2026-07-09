# HanuBees.Ai Dashboard

Admin and user dashboard for controlling HanuBees.Ai CLI access.

## Features

- **Admin Dashboard**
  - See all users
  - Ban/unban users instantly
  - Revoke API keys instantly
  - View usage activity
- **User Dashboard**
  - Create and manage API keys
  - View usage history
  - See account status
- **CLI Validation API**
  - `/api/validate-key` — checks API keys in real time
  - Returns banned/revoked status immediately

## Tech Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase Auth + PostgreSQL
- Vercel (deployment)

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Go to Project Settings → API.
3. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `Project API keys` → `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `Project API keys` → `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Run the database schema

Open the Supabase SQL Editor and run the contents of `supabase/schema.sql`.

This creates:
- `profiles` table (extends auth.users)
- `api_keys` table
- `usage_logs` table
- `revoked_tokens` table
- RLS policies
- Trigger to auto-create profile on signup

### 3. Set environment variables

```bash
cp .env.local.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_API_KEY=any-strong-random-string
```

### 4. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The first user to sign up becomes an `admin` automatically.

### 5. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add the environment variables in Vercel dashboard:
- Project Settings → Environment Variables

## How Users Use It

1. User signs up at `/login`.
2. User goes to `/dashboard`.
3. User creates an API key.
4. User copies the key and sets it in their environment:

```bash
# Windows PowerShell
$env:HANUBEES_API_KEY="hb_xxxxxxxx"

# Windows CMD
set HANUBEES_API_KEY=hb_xxxxxxxx

# Linux/Mac
export HANUBEES_API_KEY=hb_xxxxxxxx
```

## How the CLI Validates Keys

The HanuBees CLI should call:

```bash
POST https://your-dashboard.vercel.app/api/validate-key
Authorization: Bearer <HANUBEES_API_KEY>
```

Response:

```json
{
  "valid": true,
  "user": { "id": "...", "email": "..." },
  "key": { "id": "...", "name": "...", "created_at": "..." }
}
```

If banned or revoked:

```json
{
  "valid": false,
  "error": "User banned"
}
```

## Admin Controls

Go to `/admin` after signing in as an admin.

- **Ban user**: Removes all access immediately. All their API keys are revoked.
- **Unban user**: Restores access.
- **Revoke key**: Revokes a single API key immediately.

## Security Notes

- API keys are stored as SHA-256 hashes. Only the full key is shown once on creation.
- The validation endpoint uses the service role key to bypass RLS.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_API_KEY` secret.
