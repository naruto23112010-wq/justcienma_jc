# JustCinema admin communications setup

The owner dashboard sends individual and opted-in announcement emails through the owner's Gmail account using the Gmail API. No Resend account is used.

## 1. Configure Google Gmail API (one-time)

1. Open the Google Cloud project that owns the OAuth client used for the JustCinema owner account.
2. Enable **Gmail API** for that project.
3. Configure the OAuth consent screen and add the owner Google account as a test user while testing.
4. Create or reuse a **Web application OAuth client**. Keep its client secret private.
5. Generate an offline OAuth grant for the owner account with this single Gmail scope:
   `https://www.googleapis.com/auth/gmail.send`
   Request offline access and explicit consent so Google returns a refresh token. The Google OAuth Playground can be used with the same OAuth client credentials for this one-time owner authorization.
6. Copy the OAuth client ID, client secret, refresh token, and the exact Gmail address that will send the messages.

**Important:** Gmail's `gmail.send` permission is a sensitive scope. If the Google OAuth app remains in Testing mode, Google refresh-token authorizations for Gmail scopes expire after 7 days. For ongoing use, review Google's publishing and verification requirements for the app's intended audience. Do not share OAuth secrets or tokens in chat, GitHub, or browser code.


## 2.1 Selected sender mailbox

The requested sender mailbox for this setup is `owner.of.jc@gmail.com`. Sign in to Google Cloud and complete the OAuth consent/grant while authenticated as this exact Google account. Set `GOOGLE_SENDER_EMAIL` to `owner.of.jc@gmail.com` in Supabase only after that same mailbox has granted the `gmail.send` permission. The address alone does not authorize sending, and no messages can be sent until the OAuth client and refresh token are configured.

## 2. Add Supabase Edge Function secrets

In Supabase Dashboard → Edge Functions → Secrets, add these four secrets:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`
- `GOOGLE_SENDER_EMAIL`

The sender address must belong to the Google account that granted the Gmail permission (or be a verified Gmail send-as alias). Keep all secrets server-side. Never put them in `admin.html`, `index.html`, or any public JavaScript file.

After adding or changing secrets, deploy the `admin-communications` Edge Function so the updated function code is active.

## 3. Message behavior

- Individual messages go to one selected, confirmed account.
- Announcements go only to confirmed accounts that explicitly opted in to email updates.
- Announcement recipients are deduplicated by normalized email address so the same mailbox is not sent the same batch twice.
- Gmail delivery is processed in batches of at most 100 recipients, with at most five concurrent sends.
- Email history is read from `jc_admin_audit_log`; the sender does not depend on the optional `jc_email_log` table.
- Delivery failures are recorded in the audit log without allowing a missing email-history table to cancel an otherwise successful send.

## 4. Account grouping

The owner dashboard groups Auth records that share the same normalized email address into one visible row and lists the available sign-in providers. This is a display and recipient-deduplication improvement; it does not delete or merge Auth user IDs or migrate profile/activity ownership. A true historical account merge needs a separately reviewed data migration to avoid losing profiles, watch history, or permissions.

Supabase Auth also supports automatic identity linking for matching verified email addresses. Existing duplicate Auth records are not assumed to have been merged retroactively.

## 5. Security

The Edge Function verifies the caller's Supabase session and checks `admin_roles.role = owner` before listing account emails or sending messages. The browser publishable key is not an admin credential. The service-role key and all Google OAuth secrets remain server-side. Email message bodies are not stored in the audit log.
