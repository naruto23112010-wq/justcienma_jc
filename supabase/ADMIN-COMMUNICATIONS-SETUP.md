# Supabase admin communications setup

This folder contains the server-side function used by the JustCinema owner dashboard.

## 1. Deploy the Edge Function

Install the Supabase CLI, then run from the repository root:

```bash
supabase login
supabase link --project-ref mgdsdwtqidkfpugjigrg
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY RESEND_API_KEY=YOUR_RESEND_API_KEY RESEND_FROM_EMAIL="JustCinema <updates@your-verified-domain.com>"
supabase functions deploy admin-communications
```

Use the service-role key only as a Supabase Function secret. Never put it in HTML, JavaScript shipped to browsers, or GitHub. Verify a sending domain with Resend before setting RESEND_FROM_EMAIL.

## 2. Email preference

Users must sign in and explicitly enable the email-updates checkbox in their account panel. It is off by default. The function sends announcements only to confirmed accounts whose user metadata contains `email_updates: true`.

## 3. Security

The function verifies the caller's Supabase session and checks `admin_roles.role = owner` on the server before listing user emails or sending email. The browser publishable key is not an admin credential. Do not expose the service-role key.

The current sender is limited to 100 recipients per request. The owner dashboard lists accounts but only displays email addresses to an authenticated owner.
