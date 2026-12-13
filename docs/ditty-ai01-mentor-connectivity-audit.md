# DITTY-AI01 — Mentor connectivity and capability audit

**Audit date:** 2026-12-12 (America/New_York)  
**Scope:** Read-only examination of existing repository interfaces; documentation change in Ditty only.  
**Status:** Source-inspected, runtime **not** validated. No AI mentor connections deployed.

## Baseline

Ditty `main` at initial inspection: `1a5026a53df05458f45d4522a5bcd20e03081076`. PRs #1 (recording), #2 (multitrack) and #3 (Creative Circle) are merged. Ditty currently provides local audio tools and a client-side manual mentor handoff, not live AI generation.

## Verified public components

| Mentor/service | Evidence inspected | Actual contract | Ditty readiness |
| --- | --- | --- | --- |
| Eiren | `artist1970/Eiren.github.io/eiren-adapter.js` v0.1.1; `specialist-manifest.json` | `prepare(context)` produces guidance/resource hints; `execute(context)` returns `executed:false`, `handoff-required`. Public domains include lyrics and poetry. | Handoff candidate only; **not** live model |
| Moirai | `artist1970/Moirai.github.io/moirai-adapter.js` v0.1.0; `specialist-manifest.json` | `prepare(context)` provides musical modes and hints; `execute(context)` returns `executed:false`, `handoff-required`; explicit recording/mixing/publishing nonclaims. | Handoff candidate only; **not** music generator |
| Zelle | `artist1970/Zelle.github.io/zelle-adapter.js` v0.1.0; public role documentation | `prepare(context)` offers creative guidance/resource hints, `execute(context)` handoff required, no remote execution. | Handoff candidate only |
| Eiren conversation | `artist1970/Eiren.github.io/eiren-conversation-v1.js` | `window.EirenConversation` supports local contextual responses and opt-in continuity; expressly no network AI. | Separate local scripted experience, not equivalent to an authenticated mentor service |
| Moirai conversation | `artist1970/Moirai.github.io/moirai-conversation-v1.js` | `window.MoiraiConversation` consumes reviewed public Q&A and provides bounded local responses. | Public-data experiment candidate; needs cross-origin/release checks |
| Zelle conversation | `artist1970/Zelle.github.io/zelle-conversation.js` | Curated local response engine with separate opt-in review queue; not remote AI. | Public-data experiment candidate; opt-in data behavior must be re-reviewed |
| Creative Spark Q&A | `artist1970/Moirai.github.io/creative-spark-mentor-qa-v1.js` | `window.CreativeSparkMentorQA` loads approved *public* records from published mentor sites; provides attributed answers. | Public-only reference mechanism; cross-origin fetch and availability untested |
| CORE governance | `artist1970/CORE/KNOWLEDGE_RELEASE_CONTRACT_V1.md` | Reviewed-public release, provenance, audience, integrity, and explicit permission rules. | Normative policy, not active AI runtime |
| AIPCore | `artist1970/AIPCore` repository root found | Existing repository with dictionary, dist, integrations and mentor manifest. No specific callable Ditty production API verified in this pass. | **Not connected** |
| Creative Spark | `artist1970/creative-spark.github.io` README and integrations directory inspected | Creative resource and private review workspaces exist. No permitted live inference endpoint verified. | **Not connected** |
| PIDCore | Searched connected artist1970 repository inventory for `PIDCore` / `PID` and looked for exact repository. | No exact integration API or repository established from this search. This does **not** prove PIDCore does not exist elsewhere. | **Unverified** |

## Architectural distinctions and failure modes

1. A **handoff** is a structured intent and resource hint, not a completed conversation, generation, or file operation.
2. A **local curated response** is not a generative model or permission to claim the mentor independently reasoned about a user's complete song.
3. **Public approved knowledge** does not authorize training, private file access, disclosure of session content, or direct reuse of another mentor's persona.
4. Cross-origin static script delivery and CORS are subject to runtime checks; published URLs cannot be assumed correct merely because source code references them.
5. Client-side consent cannot substitute for server-enforced authorization on protected APIs.
6. Music generation and audio transforms will require independent model/license, resource, latency, consent, retention and voice-preservation review.
7. Preserve Ditty's offline-first workflow. A missing or unavailable mentor endpoint must fail closed and keep the local studio usable.

## Proposed first actual integration (DITTY-AI02)

**Phase A — public-safe readiness probe, not AI execution.** Add a mentor availability/readiness panel that clearly distinguishes `local`, `reviewed-public`, `handoff-only`, `unavailable` and `connected-verified`. Show truthful provenance and fallback. No user content sent during probe.

**Phase B — opt-in and bounded public knowledge.** Once cross-origin compatibility and provenance are verified, allow explicitly selected reviewed-public mentor records to inform *labelled references*, not masquerade as live mentor output. Ship only with explicit user initiation and a no-network fallback.

**Phase C — live mentor service.** Require approved API specification, authentication, per-request user consent, retention and origin limits, revocation, audit receipts, identity isolation, and integration tests before wiring real AI requests.

**Phase D — AI-generated instrumentation.** Separate consent, license and audio integrity gates; preserve unmodified vocal stem and clear comparison to generated content.

## Minimum QA gates before activation

- Existing Ditty recording and multitrack workflows regressions.
- No audio, lyrics or handoff submitted on page load or mentor toggle.
- Reject unknown mentor IDs; block cross-mentor identity spoofing and client-driven privilege elevation.
- Explicit opt-in per service and per material transfer, with working revoke and cancel.
- Approved public records with source ID, license/provenance, reviewer status, integrity and revision.
- Negative tests: offline, invalid format, CORS failure, malformed response, blocked endpoint, timeout, revoked consent.
- No unsupported `connected`, `executed`, `published`, `remembered` or `voice-preserved` claims.
- No private CORE internals or credentials in any browser-delivered files.

## Decisions

- Keep `artist1970/Ditty.github.io` as Ditty's AI application repository.
- Keep The Refrain as the music environment and external resource home; link rather than duplicate.
- Keep Eiren (lyrics), Moirai (music), and Zelle (visuals) separately identified. Creative Circle remains optional and artist-directed.
- Do not add live network connectors until verified.
- No music recordings or private original works committed to a public repo.

## Source pointers

- https://github.com/artist1970/Eiren.github.io/blob/main/eiren-adapter.js
- https://github.com/artist1970/Moirai.github.io/blob/main/moirai-adapter.js
- https://github.com/artist1970/Zelle.github.io/blob/main/zelle-adapter.js
- https://github.com/artist1970/Moirai.github.io/blob/main/creative-spark-mentor-qa-v1.js
- https://github.com/artist1970/CORE/blob/main/KNOWLEDGE_RELEASE_CONTRACT_V1.md
- https://github.com/artist1970/AIPCore
- https://github.com/artist1970/creative-spark.github.io
