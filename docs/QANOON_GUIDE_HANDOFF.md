# Qanoon Guide Handoff

## Architecture

- **Vector index:** Pinecone index `pk-laws`, configured for 1024-dimensional vectors. Embeddings use Pinecone Inference with `multilingual-e5-large`.
- **Request orchestration:** Supabase Edge Function `qanoon-guide` authenticates users, handles retrieval and answer generation, and persists conversations and feedback.
- **Supabase tables:** `qg_chats`, `qg_messages`, `qg_feedback`, and `qg_usage`. The Qanoon Guide migration enables RLS on all four; policies scope chat, message, and feedback access to the owning user, while usage reads are owner-scoped.
- **Frontend routes:** `/qanoon-guide` is the authenticated feature; `/features/qanoon-guide` is its public marketing page.

## Runtime configuration and project safety

### Names used by the function

Required provider/configuration variables:

- `PINECONE_API_KEY`
- `PINECONE_INDEX_HOST`
- `LLM_API_KEY`

The function also requires Supabase's Edge Function runtime variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, plus either `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY`. These are platform-provided; do not copy the service role key into frontend configuration.

Optional function settings (not secrets):

- `LLM_PROVIDER` (defaults to `Gemini`)
- `LLM_BASE_URL` (defaults to Google's Gemini OpenAI-compatible endpoint)
- `LLM_MODEL` (defaults to `gemini-3.1-flash-lite`)
- `MIN_SCORE` (defaults to `0.30`)
- `QG_DAILY_LIMIT` (defaults to `50`)

### Setting provider values from PowerShell

Before any remote command, confirm in the Supabase Dashboard that the intended project is **peshify**, ref **`segliwpmvwnnmofvwuho`**. The repository's `supabase/config.toml` currently says `project_id = "peshify-app"`; do not rely on the linked local project for production targeting. Use the explicit ref below.

Replace the placeholders locally with the approved values. Do not paste a command containing real values into tickets, chat, documentation, or logs. This command sets provider configuration only; it does not change database schema or migration history.

```powershell
npx supabase secrets set `
  PINECONE_API_KEY="<PINECONE_API_KEY>" `
  PINECONE_INDEX_HOST="<PINECONE_INDEX_HOST>" `
  LLM_API_KEY="<LLM_API_KEY>" `
  --project-ref segliwpmvwnnmofvwuho
```

Operational warnings for this project:

1. Always confirm the dashboard project is **peshify** (`segliwpmvwnnmofvwuho`) before running a remote operation.
2. Never add `--yes` to Supabase commands.
3. Never run `supabase db push`, `supabase db pull`, or migration repair commands on this project. Remote migration history is out of sync with local history.
4. If an authorized Edge Function deploy is later requested, deploy without Docker using:

   ```powershell
   npx supabase functions deploy qanoon-guide --project-ref segliwpmvwnnmofvwuho --use-api
   ```

   The `--use-api` flag bundles the function server-side without Docker. This handoff does not authorize or perform a deploy.

## Feature flags

Both flags default to **off**: the frontend checks whether each value is exactly the string `"true"`.

| Flag | Default | Effect |
| --- | --- | --- |
| `NEXT_PUBLIC_QANOON_GUIDE_ENABLED` | `false` | Shows the authenticated `/qanoon-guide` feature and navigation entries. |
| `NEXT_PUBLIC_QG_MARKETING_ENABLED` | `false` | Shows Qanoon Guide marketing/navigation content and includes `/features/qanoon-guide/` in sitemap generation when enabled at build time. |

`web/scripts/build-seo-assets.mjs` removes the Qanoon Guide URL from the sitemap input and adds it only when `NEXT_PUBLIC_QG_MARKETING_ENABLED` is exactly `true` during the build. It also rewrites `robots.txt`. Check the generated sitemap artifact in the release build; the checked-in sitemap currently omits the Qanoon Guide marketing URL.

## Local checks

Run from PowerShell at the repository root:

```powershell
Set-Location web
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

The build runs `build:seo` first, so it regenerates sitemap and robots assets from the build-time feature flag. Keep deployment/build environment configuration intentional and review those generated assets before release.

## Not-found card contract

The frontend only shows the “not in our library yet” card when an assistant response matches a canned retrieval-miss response from `supabase/functions/qanoon-guide/core.ts`. It recognizes the English, Urdu, and Roman Urdu `NOT_FOUND` responses and the corresponding three `defenceNotFound` responses. Empty `sources` alone is not a not-found signal because identity answers and refusals also have no sources.

`web/tests/qanoon-guide-not-found.contract.test.ts` reads `core.ts`, extracts all six response strings, checks their complete-string fingerprints and expected language variants, and asserts that the frontend matcher recognizes each one. If the function wording changes, update the matching prefixes in `web/lib/qanoon-guide-not-found.ts` and the corresponding hashes in the contract test. If a language variant is added, add it to the expected language set, matcher, and hash map. Run the contract test before changing or shipping either side.

## Known issues and TODOs

- Replace the currently free Gemini configuration with an approved paid LLM account/provider before real advocates use the feature; establish billing, rate limits, and an operational owner.
- Update the privacy policy to accurately describe Qanoon Guide questions, generated answers, source retrieval, feedback, retention, and provider processing.
- Provincial laws and case law are not currently covered; plan coverage and legal-source review before announcing them.
- Add requested missing laws, including the Narcotic Substances Act and Protection of Women (Criminal Laws Amendment) Act, 2006; verify exact official texts and citations.
- Add amendment and current-status tracking for statutes and returned sections.
- Confirm the **asli** support email address and update `web/lib/qanoon-guide-contact.ts` (currently it takes the address from `SITE.email` in `web/lib/siteConfig.ts`).
- Provide and wire the final 1200x630 Open Graph image.
- Add the founder bio and verified `sameAs` profile URLs when supplied.
- Repair the existing Urdu i18n parity gaps and rerun `npm.cmd run i18n:check` until it passes.
- Verify sitemap flag behavior in the actual release pipeline: set the flag before the build, inspect the generated sitemap, and ensure the route is absent when the flag is off.
- Evaluate the cause-list auto-fetch idea with PITB, including official data access, permission, reliability, and maintenance requirements before implementation.
- Clean up test chats using an approved, ownership-safe process; do not remove user data as part of routine development.
- Resolve repository/production drift: ensure intended Qanoon Guide changes are reviewed, committed, and deliberately released rather than assuming a local change is deployed.

## Before merging to `main`

- [ ] Review the complete diff and confirm it contains only intended files; inspect generated build artifacts and avoid committing local `.next` output.
- [ ] Confirm no secret values, `.env` files, database dumps, or test-user data are included.
- [ ] Run tests, typecheck, lint, and build; resolve failures and review existing warnings.
- [ ] Run the i18n checker and confirm EN/UR parity for new or changed strings.
- [ ] Check Qanoon Guide app and marketing flags, metadata, sitemap, robots rules, and the 1200x630 OG asset for the intended release configuration.
- [ ] Verify the six not-found text contracts remain synchronized with Edge Function `core.ts`.
- [ ] Confirm the intended Supabase project is peshify (`segliwpmvwnnmofvwuho`); do not run database push/pull/repair commands.
- [ ] Ensure provider billing, the approved support email, privacy policy wording, and Beta/legal-scope copy are ready before inviting real advocates.
- [ ] Confirm with the release owner which changes are committed and which frontend/function artifacts have actually been deployed.

## Current worktree and deployment status

At handoff creation, `git status --short --untracked-files=normal` showed no modified tracked files and these untracked paths:

- `backup-before-qg.sql` — filename only observed; contents were not opened. Treat as a potentially sensitive database dump and do not commit without explicit review and approval.
- `docs/qanoon-guide-reference/` — untracked Qanoon Guide reference/demo material, including generated `.next-local` output; review and exclude local build output before committing.
- `docs/QANOON_GUIDE_HANDOFF.md` — this new handoff document.

No deploy was performed for this task. Local Git status cannot prove whether any committed code is deployed; verify production frontend and Edge Function versions with the release owner before describing them as live.

## References

- [Supabase CLI reference: secrets set and functions deploy](https://supabase.com/docs/reference/cli/introduction)
- [Supabase CLI v3 changelog](https://supabase.com/changelog/supabase-cli-v3)
