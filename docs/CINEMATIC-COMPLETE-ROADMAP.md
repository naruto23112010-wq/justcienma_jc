# Just Cinema — Cinematic Complete Experience Roadmap

## Product direction
A cohesive cinematic identity built around deep-black surfaces, restrained violet lighting, cyan highlights, clear Arabic RTL typography, and consistent responsive behavior. Existing application behavior is the source of truth: visual work must not remove or silently replace working features.

## Guardrails
- Work only on `naruto23112010-wq/justcienma_jc`.
- All implementation work stays on `feature/cinematic-complete-experience` until reviewed.
- Never merge to `main`, deploy Production, change Supabase data/schema/policies, or rotate secrets as part of a visual pass.
- Preserve authentication, profiles, Kids mode, search, filters, saved/favorite/watched lists, continue watching, custom media, live TV, watch-party, reports, analytics, owner tools, guide video, and all existing navigation.
- Prefer additive, page-scoped changes; avoid broad DOM rewrites and unverified data migrations.

## Workstreams

### 1. Cinematic design system
- Shared color, spacing, radius, elevation, focus, and motion tokens.
- Consistent page surfaces, controls, typography, cards, and empty/error states.
- Respect reduced-motion preferences and keyboard focus visibility.
- Keep desktop compositions intact while making mobile controls compact and touch-friendly.

### 2. Discovery and homepage
- Audit hero spotlight, discovery shortcuts, category rails, poster grids, and continue-watching shelf.
- Improve content hierarchy, poster consistency, loading placeholders, and section navigation.
- Retain existing data sources and card actions.

### 3. Watch experience
- Audit player sizing, server selection, episode navigation, captions, quality controls, and save/favorite/watched actions.
- Improve responsive player layout and accessible control labels without changing playback providers or source URLs.

### 4. Profiles and personalization
- Audit profile creation/management, active-profile persistence, Kids mode, history, saved items, and favorites.
- Ensure profile-scoped data remains isolated and existing local-storage keys remain compatible.

### 5. Search and navigation
- Audit search panel, filters, keyboard shortcut, drawer, mobile dock, and cross-page links.
- Improve focus handling, overflow, empty states, and navigation consistency without hiding actions.

### 6. Owner tools and reliability
- Review admin, analytics, and reports UI for responsive tables/cards, loading/error states, and accessible status messaging.
- Do not weaken authorization or expose private account data.

### 7. Performance and accessibility
- Preserve lazy image loading and defer non-critical scripts.
- Check layout stability, image dimensions, keyboard operation, reduced motion, contrast, and mobile overflow.
- Avoid adding dependencies unless a measurable need is demonstrated.

## Validation gates
1. JavaScript syntax check across standalone and inline scripts.
2. HTML/local-asset integrity check across every page.
3. Shared design-system coverage check for every root HTML page.
4. Preview deployment must complete successfully.
5. Review mobile and desktop pages, profile gate, watch page, profiles, party, and owner-only pages.
6. Open a PR only after static checks and preview review; report any checks that cannot be run.
7. Production remains unchanged until explicit approval.
