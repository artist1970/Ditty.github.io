# DITTY-AI03B — Public Knowledge QA & Browser Verification

This increment strengthens the merged public-knowledge pilot without introducing a live AI service.

## Automated repository checks

The `.github/workflows/mentor-contract-checks.yml` workflow runs on related PRs, pushes to main, or on demand.

- Validate JavaScript syntax with Node.
- Run the existing `mentor-readiness` and `public-knowledge` test suites.
- Use read-only GitHub Actions permissions and no application secrets.

**Limitations:** The workflow validates source and static contracts only. It does not prove HTTPS publication, CORS, browser rendering, third-party availability, or correctness of the published records.

## Corrected UI state boundaries

- Switching mentor selection aborts an outstanding knowledge fetch and clears the old results.
- A late response from the old mentor cannot activate a now-unselected mentor.
- Clearing a question no longer displays a misleading "no match" message.
- Queries still run locally; no artist text is included in the public JSON fetch.

## Human QA checklist (still required)

1. Open Ditty Creative Circle over its actual deployed HTTPS origin.
2. Check Eiren, Moirai, Zelle libraries one by one.
3. In browser DevTools > Network, confirm no external library request before clicking `Load public library`.
4. Click Load and verify expected JSON is fetched; confirm CORS policy allows it and no question or audio is transmitted.
5. Enter subject questions and confirm answer labels show **approved public reference**, not "live AI".
6. Change mentor during a slow load and verify stale responses are ignored.
7. Disconnect network; verify explicit fallback message, local studio and handoff remain usable.
8. Verify the source link, layout, keyboard navigation, and readable 16px minimum text.
9. Verify recording, trimming, multitrack export, and Creative Circle handoff remain unchanged.
10. Do not mark any actual generative mentor or music service as connected without a separately verified, authorized integration.

## Source verification note

Public JSON files were confirmed present in the public mentor repositories. Attempts to reach their deployed Pages URLs from the available test environment were unsuccessful, with no proof whether the cause was environment DNS restrictions, deployment state, or availability. **Treat live URL and CORS checks as outstanding.** The user-facing feature already handles unavailable sources without falsely claiming a mentor response.

## Next planned gate

Only after browser QA should a controlled multi-turn local *reference* interface be considered. A real conversational AI capability requires a verified service interface, per-request consent, privacy/security review, and an explicit distinction from scripted knowledge lookup.
