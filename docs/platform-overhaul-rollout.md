# JustCinema platform overhaul — deployment notes

This branch is a first, reviewable platform-hardening phase.

## Included
- A shared visual layer (justcinema-next.css) applied to the home, watch, profiles, admin, and analytics pages. It adds consistent focus states, reduced-motion support, responsive touch targets, form focus feedback, and restrained surface styling without replacing existing page layouts.
- An owner-protected Supabase migration for shared custom TV channels (supabase/migrations/20261224000200_jc_custom_channels.sql). It creates the storage contract, indexes active channel ordering, and applies RLS so public visitors can read active channels while only the verified owner can mutate records.

## Important rollout boundary
The channel migration is deliberately not applied to the live Supabase project by this PR. Existing channel management and playback still use the legacy local-storage path until the application read/write cutover is completed and tested. Applying the migration alone does not migrate local browser data or make channels cross-device. Do not remove the legacy keys until a verified import and UI cutover are shipped.

## Validation
- Run the repository JavaScript syntax workflow on the PR.
- Verify every page can load the additive stylesheet from the preview deployment.
- Apply the SQL only in a non-production Supabase environment first; verify anonymous reads return active channels only and non-owner writes are rejected.
- Production migration and rollout require an explicit owner approval.

## Next implementation tranche
- Connect owner channel CRUD and public TV playback to jc_custom_channels, including a one-time, non-destructive import from local storage.
- Move server scoring to a server-authoritative event model (never trust client-submitted totals).
- Finish profile CRUD against public.profiles, including secure PIN verification and migration of per-profile watch data.
- Replace full-history analytics reads with bounded database aggregates and retention.
