# DITTY Creative Circle — Public Integration Contract (Planning Stage)

## Purpose
Make the artist the final authority over collaboration with three clearly separated creative mentors:
- **Eiren**: poetry, songwriting, lyrics, expressive writing.
- **Moirai**: music, melody, arrangement, recording guidance.
- **Zelle**: cover art, design, visual storytelling.

The Creative Circle begins as a **local-only handoff planner** in `creative-circle.html`. It is **not** a live AI agent, a backend, a dialogue system, or permission to access a private mentor's files.

## Artist-controlled workflow
1. Artist explicitly selects mentor(s).
2. Artist enters project title, stage, and creative request.
3. App prepares **only a local text handoff** with selected mentor scopes.
4. Artist reviews, copies, or downloads the text.
5. Any future real mentor service must receive separately authorized consent and handoff.

## Safety boundaries
- A mentor must not impersonate a different mentor or silently blend identities.
- Eiren's identity/continuity is a configured creative persona, not a claim that an AI instance remembers past sessions.
- No generated output should claim to be advice from a connected AI until the integration succeeds.
- No private recordings, lyrics, or user records sent to a backend without explicit opt-in and clear retention policy.
- Do not include CORE internals, secrets, prompt registries, credentials, or private endpoints in public Ditty.
- No voice cloning, source-audio replacement, publishing, or training authorization implied by participation.
- Revocable delegation, scoped permissions, provenance, and failure-safe offline behavior are prerequisites to connecting AIPCore, PIDCore or Creative Spark.
- Permission to offer creative suggestions never delegates final authorship or publication decisions.

## Proposed adapter contract (not active)
Public UI may eventually send an artist-approved handoff with mentor ID, scope, per-request consent, a project-local reference, and only the content necessary for that request. Backends should report whether an actual response was generated or an integration was unavailable. Do not log source lyrics or audio by default.

## Verification before real AI activation
Confirm each mentor's canonical CORE boundaries and Creative Spark/AIPCore/PIDCore API surface, authorization, origin security, runtime readiness and offline fallback. Add integration tests for unauthorized access, failed responses, opt-out, cross-mentor confusion and retention.

## Current implementation
DITTY-CIRCLE-01 adds a frontend-only form and plain-text handoff. It does not modify The Refrain, any mentor repository, AIPCore, CORE, PIDCore, or Creative Spark.
