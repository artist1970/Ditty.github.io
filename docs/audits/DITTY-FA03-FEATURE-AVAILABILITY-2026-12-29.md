# DITTY-FA03 — Full availability and navigation forensic audit

**Inspected:** 2026-12-29, `artist1970/Ditty.github.io` at `main` after merged PR #31. **Method:** GitHub source readback, recursive tree, eight public HTML routes, module imports, UI controls, master dashboard links, canonical shell scripts, GitHub Actions run/job/logs, past browser smoke evidence. **Not claimed:** an interactive live Mac/browser acceptance run, acoustic listening, a live profile test, or complete integration certification.

## Executive finding

Eight user-facing workspaces are committed and linked in the Ditty repo. Every commissioned workspace has a direct path from the main `index.html` (occasionally through a dedicated link rather than a sidebar item). Many tools share one local Current Song controller, portable `.ditty` project codec, and source-preserving timeline scheduler.

**Availability is not identical to functionality**: a repository file and a URL are not sufficient evidence of correct audio/render/export behavior in an actual browser. The synthetic Chromium smoke tested part of the audio chain on an earlier head commit; the latest music and layout changes have not been fully browser certified.

## Workspace inventory

| Workspace | Entry route | Actual source-level implementation | Qualification |
| --- | --- | --- | --- |
| Main music studio | `index.html` | navigable dashboard, canonical shared VNV chrome, embedded Current Song desk | dashboard's stylized arrangement is explicitly illustrative, not a working timeline inside that visual |
| Recorder & trim | `original-studio.html` | microphone recording, file import, waveform playback, range/WAV export in `app.js` | media permissions and decoder support require browser QA |
| Multitrack | `multitrack.html` | voice/instrumental import, mix/gain/mute, WAV and portable project export, song map, tempo estimate, optional synthesized layer | bounded render; NOT a fully unconstrained professional DAW |
| Song Structure | `song-structure.html` | section types, name/tempo/meter, bars/timeline, reorder and JSON save/open in `song-structure.js` | section timing estimates are NOT verified beat alignment; shared Current Song desk is separate |
| Sovereign Composer | `sovereign-composer.html` | local step sequencer, instruments, patterns, takes, on-page composition export, audio/song handoff | soundfont downloads optional and external; no live AI composition engine |
| Samples & Sound | `samples-sound-design.html` | local waveform processing, selected passage export, saved edited takes and sample library | editor limits independent from longer .ditty originals |
| Creative Circle | `creative-circle.html` | manually prepared Eiren/Moirai/Zelle prompts; local copy/download and public readiness resources | **handoff-only**, not an interactive AI mentor chat |
| Finished Song Review | `release-review.html` | local browser audio decode, RMS-energy windows, excerpt audition, manual hook/caption selection and JSON notes export | no lyric transcription, video editing, share analytics or viral scoring |

All eight routes are referenced from the dashboard. VNV and Refrain links are externally hosted and their individual availability was not live-tested in this audit.

## Functionality topology — confirmed in source

- **Shared Current Song**: `active-song-panel.js` plus `active-song-store.js` and `ditty-project.js` on the seven original music pages; local IndexedDB source storage with revision checks, timeline clips, audio import, position/split/trim/mute/gain, editable takes and downloadable mix/selection. Does **not** appear on the separate Finished Song Review page; that page imports audio independently. No automatic shared-song handoff into Review is implemented.
- **Song structure**: `song-structure-model.js` and `song-structure.js` drive manual section editing/export. Sections can inform alignment/seek using estimates, but the Song Structure plan and playable graph remain different concepts.
- **Multitrack**: `multitrack.js`, `timeline-audio.js`, `tempo-analysis.js`, `composition-render.js`, `playback-map.js`. Feature names correspond to real controllers; need round-trip testing with actual recorded songs.
- **Composer/Samples**: composition state and samples processing actually implemented; song-graph handoffs were covered by a historical automated Chromium smoke with synthetic WAV data.
- **Release Review**: new read-only song-review subsystem is intentionally outside the shared source graph, with no exported audio/video clip (notes JSON only). It is discoverable from the homepage and the Song Structure left toolbar.
- **AI mentors**: `creative-circle.js` prepares a prompt/handoff and `mentor-readiness.js` shows connection status. No connected live Eiren/Moirai/Zelle agent is demonstrated; do not advertise this as verified AI.
- **Publication**: no verified video timeline/export, actual social publishing, uploaded accounts, or secured My Music account/publishing backend is present in Ditty. These belong on the roadmap, not in a completed-feature badge.

## Verified CI evidence and today's regression

Latest `main` commit audited: `6da15727d7d171879112d0eaa7ba82836100e249`.
- [GitHub Pages deployment, run 52546308375](https://github.com/artist1970/Ditty.github.io/actions/runs/52546308375) — **SUCCESS** 2026-12-29 14:55 UTC.
- [Contract workflow, run 52546311279](https://github.com/artist1970/Ditty.github.io/actions/runs/52546311279) — **FAILURE** same timestamp. The log reports **112/113 Node tests passing** and a *single stale assertion* in `tests/ditty-vnv-light-theme.test.cjs`: it matches an exact `<body data-ditty-theme="refrain">` tag and rejects the later, valid `data-ditty-page` attribute on the new canonical shell pages. The workflow's JavaScript syntax stage passed. This does not itself show a broken audio engine, but main cannot be signed off green until CI passes.
- Prior synthetic audio Chromium smoke and Node tests were documented as passing for commit `0d3db3f0eb52670ef2b8b0482af67af480d87285` (runs 49188305366 and 49188305320). Historical passing tests do **not** certify this latest main.

The accompanying minimal CI fix adjusts the tag match to accept additional attributes. A separate `tests/ditty-fa03-availability.test.cjs` adds a cross-route inventory guard for the actual eight pages, shared song engine, dashboard destinations and explicitly limited two-page VNV chrome pilot. Neither changes a working music controller.

## Confirmed presentation/navigation gaps to prioritize

1. **Universal shell inconsistency:** The canonical shared 333 ticker, AutoPopulate ticker, VNV header, hamburger, compact translator, toolbars and global support are mounted through `ditty-vnv-shell.js` on only `index.html` and `song-structure.html`. The other six workspaces still have their historic custom headers or no canonical shell. This is the biggest architecture/navigation parity gap.
2. **Release Review disconnected from Current Song:** there is a separate upload and no direct read-only passage handoff from the Current Song database. The user must reselect a finished master in Review.
3. **Dashboard appearance vs functional control:** The top-level home dashboard arrangement timeline is a **preview**. Its transport buttons navigate to real workspaces, not inline playback. This is truthful in its caption but may mislead visitors if visually interpreted as operational.
4. **Layered software and incomplete AI integration:** Independent composer JSON, song structure attachment, shared .ditty graph, and public music mentors have different contracts. Some are connected through explicit export/import, not automatic sync. Creative Circle is not a connected generative chat.
5. **Accessibility and full-size QA:** At true 100% zoom, test focus/tab sequence, selected disabled controls, contrast, scroll persistence, screen reader announcements, and narrow-device fixed docks. Current screenshots are informative but cannot prove these.
6. **Long-form media risks:** the older `docs/audits/DITTY-LONGFORM-SOURCE-2026-12-23.md` lists upper bounds and RAM/IndexedDB costs. Large WAV albums and browser backup quotas require real device validation before promising 30-minute projects.

## Recommended incremental acceptance sequence

**FA03A — Repair test drift and freeze a truthful topology audit.** Run full Node suite on the proposed audit PR and verify the current source routes. No music engines touched.

**FA03B — Canonical chrome rollout** to `original-studio.html`, `multitrack.html`, `creative-circle.html`, `release-review.html`, `samples-sound-design.html` and `sovereign-composer.html` in smaller, visually reviewable groups. Each requires page-specific contextual toolbar config, no competing menus, one header and two tickers, preserved audio/song engine and tab handling.

**FA03C — Studio-to-review bridge.** Add explicit opt-in Current Song / exported master handoff to Finished Song Review, maintaining separate originals, no silent uploads and URL-safe playback.

**FA03D — Real artist recording acceptance.** Use a *copy* of a user-owned 2–3-minute song, in supported Chrome, to test import, playback, waveform, clip edit/split, multitrack alignment, source-safe export and re-open; then test tablet/mobile, failure/recovery and theme-switch behavior.

**FA03E — Release workflow expansion** only after source/music browser certification: non-destructive WAV excerpt output, video sync/edit/export, release metadata and secure My Music handoff.

### Sign-off

**Current status: code and route inventory COMPLETE; current branch CI FAILING (stale test); live music/function integration NOT CERTIFIED.** The audit does not assert a missing implementation is secretly working, nor that every UI control has been manually clicked on a real device.
