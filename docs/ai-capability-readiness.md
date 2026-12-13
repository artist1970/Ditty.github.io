# Ditty AI Capability Readiness Register

This is a public-safe register, **not** a proof of a working AI backend. Evidence was inspected on 2026-12-12. No user content, audio, or API credentials were used in this audit.

| Capability | Availability based on inspected source | Activation status |
| --- | --- | --- |
| Import and trim audio | Ditty local studio implementation | Merged; browser QA outstanding |
| Multitrack import/mix/export | Ditty two-track implementation | Merged; browser QA outstanding |
| Creative Circle invitation | Local manual handoff composer | Merged; no live mentor connection |
| Eiren lyric guidance | Public specialist handoff and a separate local conversation engine | Not connected to Ditty |
| Moirai music advice | Public specialist handoff and a separate curated Q&A engine | Not connected to Ditty |
| Zelle visual guidance | Public specialist handoff and a separate curated Q&A engine | Not connected to Ditty |
| Shared Creative Spark references | Reviewed-public source lookup script identified | Runtime/CORS/unified approval not verified |
| AIPCore public lexical resources | Repository discovered | Ditty consumer contract not verified |
| PIDCore | No exact interface located during audit | Unverified |
| Live LLM or generative music backend | None proven in Ditty or inspected mentor adapters | Not implemented |
| Consent-bound vocal generation | No permitted workflow proven | Not implemented |

## Acceptance criteria for next PR

A future interactive readiness feature must be truthful about actual state, must not ask for credentials or source audio, and must default to offline-safe status. No automatically initiated remote requests. Keep read-only public documentation separate from private architecture.

See [full audit](ditty-ai01-mentor-connectivity-audit.md).
