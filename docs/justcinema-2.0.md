# Just Cinema 2.0 — review scope

## Included in this branch

- Restores the account-level email updates opt-in. It is off unless the signed-in account explicitly saved `email_updates: true`, and users can disable it from the same account panel.
- Connects owner-managed custom TV channels to `public.jc_custom_channels` when the additive Supabase migration is available.
- Imports existing browser-local channel entries into shared storage without deleting the local copy. Duplicate detection uses the channel name and stream URL.
- Keeps a local-storage fallback until the shared table is available. The public TV grid reads active shared channels and merges any local-only entries without duplicating matching channels.
- Validates owner-entered stream and fallback URLs as HTTPS before saving.
- Adds a CI integrity check for HTML page metadata and local script/stylesheet/icon references.

## Rollout boundary

The Supabase migration `supabase/migrations/20261224000200_jc_custom_channels.sql` is included on the existing main branch but is **not applied to production by this PR**. Until an authorized migration is applied, channel management remains functional through its local-storage fallback. Applying the migration is a separate production data/schema action and requires explicit approval.

No production database, production domain, or production deployment is changed by this branch.

## Validation

GitHub Actions runs:
- `node scripts/check-js-syntax.mjs`
- `node scripts/check-site-integrity.mjs`

The Vercel preview should be checked for sign-in, email preference save/disable, owner channel CRUD, TV playback selection, and fallback behavior before merging.
