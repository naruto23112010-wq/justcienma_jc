# Supabase admin communications setup

This folder contains the server-side function used by the JustCinema owner dashboard.

## 1. Prepare the email history table

Run the SQL in `supabase/admin-email-log.sql` in the Supabase SQL Editor. It creates an RLS-protected delivery history readable only by the owner.

## 2. Deploy the Edge Function

Install the Supabase CLI, then run from the repository root:

```bash
supabase login
supabase link --project-ref mgdsdwtqidkfpugjigrg
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY RESEND_API_KEY=YOUR_RESEND_API_KEY RESEND_FROM_EMAIL="JustCinema <updates@your-verified-domain.com>"
supabase functions deploy admin-communications
```

Use the service-role key only as a Supabase Function secret. Never put it in HTML, JavaScript shipped to browsers, or GitHub. Verify a sending domain with Resend before setting RESEND_FROM_EMAIL.

## 3. Email preference and message types

The account panel includes an explicit email-updates opt-in. It is off by default and is stored in the signed-in user's Supabase Auth metadata as `email_updates: true`. Users can turn it off from the same account panel. Bulk announcements are sent only to confirmed accounts with this explicit opt-in.

Individual messages are intended for account-related or support communication, not promotional campaigns. The owner must select a confirmed account and confirm before sending.

## 4. Security

The function verifies the caller's Supabase session and checks `admin_roles.role = owner` on the server before listing user emails or sending email. The browser publishable key is not an admin credential. Do not expose the service-role key.

The sender processes bulk announcements in batches of at most 100 recipients. The owner dashboard advances a batch offset so continuing a campaign does not resend the first batch. The owner dashboard lists accounts and email addresses only after the Edge Function independently verifies the caller's owner role. The delivery history stores recipient account IDs, message type, subject, status, and timestamp; it does not store message bodies.


## 4. Live presence and analytics

Run `supabase/jc-live-presence.sql` in the Supabase SQL Editor before enabling the new live counter. Then deploy the presence endpoint:

```bash
supabase functions deploy jc-live-presence --no-verify-jwt
```

JWT verification is performed inside this function with Supabase Auth. The gateway check is disabled only because anonymous visitors also send heartbeats; authenticated requests are independently validated with `auth.getUser(token)`, and analytics reads additionally require the owner role. Keep the service-role key only in Edge Function secrets.

The website records page events as before. Live presence uses a separate table, with guest sessions counted individually and authenticated users deduplicated by verified user ID. Presence expires from the online count after 60 seconds without a heartbeat. No public table write policy is added.
