# DITTY-FA01 — Forensic Song-Graph & Control Topology Audit

**Date:** 2026-12-13  
**Base revision:** `bd0602dfaedbb574a8aa81d2880cb9be65eac205` (`main`, after PR #20).  
**Status:** Read-only forensic source inspection; **not** a production browser, accessibility, or audio-output certification.  
**Scope:** Current Song waveform, transport/playhead, Song Structure graph, Sovereign Composer note grid, Samples & Sound editor, derived clips, Multitrack, recorder, save/export, tests.

## Executive finding

Ditty has several *visually related but operationally independent* song graphs. The shared Current Song panel renders **real** decoded source waveforms, but does **not** bind its selection/playhead to Multitrack's transport, song-structure diagram, or Sovereign Composer's audio engine. Splitting produces standalone derived WAV blobs in local IndexedDB; it does **not** create rearrangeable tracks/clips in the audible mix. The current project archive also does not serialize a clip arrangement. The user's complaint that the song graph is not hooked into the controls is strongly supported by source-level evidence.

The GitHub Actions workflow ran Node syntax checks and source/model tests successfully at the audited main revision. It **does not run a real browser automation suite** for coordinated playback, waveform pointer gestures, sample handoff, project-race behavior or audio export.

## Data and control topology

```mermaid
flowchart LR
  A["Current Song .ditty<br/>IndexedDB"] --> B["Shared waveform desk<br/>active-song-panel.js"]
  A --> C["Multitrack<br/>multitrack.js"]
  A --> D["Sovereign Composer<br/>sovereign-composer.html"]
  A --> E["Song Structure<br/>song-structure.js"]
  B --> F["Independent passage preview<br/>AudioBufferSourceNode"]
  B --> G["Derived WAV clips<br/>IndexedDB, download"]
  B --> H["Selected time range<br/>target store"]
  H --> I["Samples & Sound<br/>separate editor and transport"]
  C --> J["Mix-position slider<br/>3-layer playback/export"]
  C --> K["Estimated song map<br/>playback-map.js"]
  D --> L["Note-pattern transport<br/>independent AudioContext"]
  E --> M["Bar-diagram editor<br/>planning only"]
  G -. "NO clip insertion/mix schedule" .-> J
  F -. "NO shared playhead/seek" .-> J
  L -. "NO timeline synchronization" .-> J
  M -. "NO aligned clip boundaries" .-> J
```

**Connected (but limited):**
- `ditty-project.js` embeds SHA-256-verified original audio, gain/mute, optional composition and song structure, voice-source lock and synth-mix metadata in source-preserving `.ditty` files.
- `active-song-store.js` stores one active serialized archive in browser-local IndexedDB and broadcasts generic project/clip/target change messages.
- `active-song-panel.js` decodes `voice` and `music` to draw real canvases, choose start/end, audition a passage, export a PCM WAV, and split into *separate* derivative WAVs.
- `playback-map.js` can click-to-seek **the Multitrack slider only**; its ranges are proportional bar estimates, optionally bounded by manual time markers.
- `samples-sound-design.html` can import a selected time range as its *own* audio buffer and save processing results as separate derived clips.

## Ranked findings

### Critical topology gaps — P0

**FA01-01 — Multiple authoritative playheads.**  
Evidence: `active-song-panel.js` `as-preview` starts its own `AudioBufferSourceNode`, `multitrack.js` has `mix-position`, `playback-map.js` sends an `input` event to that slider, `sovereign-composer.html` uses a distinct sequencer `play()`, and `samples-sound-design.html` runs a separate `play()`. None implements a shared per-song authoritative playhead/event contract. **Impact:** clicking/playing in the waveform cannot reliably control the mixer, composer, editor, or all page graphs.

**FA01-02 — Split creates downloads, not arrangement clips.**  
Evidence: `active-song-panel.js` `as-split-btn` calls `wav(...)` twice then `active-song-store.saveClip`; `showClips` only renders Download WAV/Delete clip. `multitrack.js` `play()`/`exportMix()` iterate the source `voice`, `music`, `synth` buffers, not the derived clip store. `ditty-project.js` serializes `voice`, `music` and composition/structure but no positioned clip objects. **Impact:** the song graph cannot place, move, trim, mute or export derived clips in the full arrangement.

**FA01-03 — The graph itself is primarily a visual preview.**  
Evidence: `active-song-panel.js` `draw()` renders min/max waveform lines into a canvas; pointer handlers only change numeric `as-start`, `as-end` and `as-split`. The canvas has no playhead overlay, clip boundaries, bar grid, arrangement offset model, or transport subscription. **Impact:** controls don't operate through a genuine editable timeline graph.

**FA01-04 — Song structures and note-pattern clips have different time models.**  
Evidence: `song-structure-model.js` computes planned bars and a duration estimate. `playback-map-model.js` scales bars proportionally across recording duration. `sovereign-composer.html` `play()` plays *the selected section* and `renderTracks()` sets pseudo-clip width based on note count rather than duration/location. `composition-render.js` renders scheduled note events in its independent browser synthesis context. **Impact:** a verse/chorus graphic does not correspond to measured clip locations or a unified playback clock.

### Functional regressions and consistency risks — P1

**FA01-05 — Original Recorder auto-restore runs before dependency exists.**  
Evidence: `original-studio.html` loads `app.js` with `defer` **before** `active-song-store.js`. At top-level `app.js` immediately executes `await window.DittyActiveSong?.loadProject()`; optional chaining returns undefined if the store is not yet initialized. There is no subsequent retry/DOMContentLoaded handler for this restoration. **Impact:** auto-loading the original voice is bypassed in the ordinary deferred-script load order even when current song storage is populated.

**FA01-06 — Cross-tab data broadcasts do not synchronize active transport state.**  
Evidence: `active-song-store.js` broadcasts project changes, and the shared waveform panel listens and rebuilds its buffers. `multitrack.js` restores its session only during page initialization and does not subscribe to store `onChange` to reconcile new source/transport state. **Impact:** two already-open Ditty pages can show/update different in-memory versions of the same supposed current song, and later saves may overwrite another page's work.

**FA01-07 — Race-prone serialized project writes.**  
Evidence: `active-song-store.js` `publishComposition` and `publishStructure` read revision, encode full embedded audio and compare revision, then call `saveProjectText` in a separate write transaction. Multitrack uses another asynchronous save queue. This is not an atomic compare-and-swap across tabs. **Impact:** independently saved edits can overwrite each other without merging; a large audio archive is reserialized for small metadata edits.

**FA01-08 — Source selection is invalidated by unrelated project saves.**  
Evidence: `saveTarget` stores the random `project.revision`; `loadTarget` refuses a target when the stored revision differs. Each `saveProjectText` creates a new revision even if only gain, notes, or title changed. **Impact:** a selected sample passage can disappear from the editor handoff after unrelated project changes, even when the underlying source bytes are identical.

**FA01-09 — Derived clips can seem to vanish when a source is added/replaced.**  
Evidence: `songIdentity(text)` uses the combination of original voice/music asset checksums. `listClips` filters by exactly that identity. Importing an additional vocal into an existing instrumental changes the identity; prior derived clips remain in IndexedDB but no longer appear. **Impact:** unexpected loss of visibility/continuity when expanding a song, despite no clip deletion.

**FA01-10 — No durable editable-clip manifest in the portable project.**  
Evidence: `active-song-store.saveClip` writes separate per-browser Blob records, while `ditty-project.js` does not embed or reference their content/positions. Clearing browser data or opening `.ditty` on another device cannot recreate the derived clip arrangement. **Impact:** local preview can differ from recovered project.

**FA01-11 — Sample handoff is dependent on an independent iframe/editor load.**  
Evidence: `active-song-panel.js` writes a target then navigates/sends a one-time `postMessage`; `samples-sound-design.html` separately calls `loadActivePassage(false)` at initialization and listens for later messages. It has its own `buffer`, `selection`, `play()`, effect graph and save-take action. **Impact:** the selection is copied into the editor rather than bound to the song timeline; iframe initialization timing, previous buffer state and stale revision checks can interfere with reliably opening the intended passage.

### Reliability and UX — P2

**FA01-12 — Expensive full decoding on routine change events.**  
Evidence: `active-song-panel.js` `refresh()` revalidates the entire source-embedded archive then decodes both tracks into AudioBuffers after every `project` broadcast, including metadata-only saves. On the current 64 MiB/track and 96 MiB/total limits, repeat allocation increases latency and risk of browser memory pressure.

**FA01-13 — Sample/passage size limits are inconsistent.**  
Evidence: original project files allow 64 MiB/track, derived WAV clips max 32 MiB, the Samples editor input max 32 MiB/180 seconds, and the selected-song transfer accepts up to 180 seconds before sample WAV storage is tested. This is defensible as a safety boundary, but needs conspicuous estimates and differentiated UI messages rather than a generic failed transfer.

**FA01-14 — Interaction/accessibility gaps.**  
Evidence: waveform canvas is pointer-enabled but itself not keyboard-operable; keyboard editing uses separate numeric controls. There is no spatial overlay representing start/end/split, no shared playhead indicator, no clip handles or snapping. The global panel is injected at the beginning of every `<main>`, shifting approved layouts and duplicating controls rather than unifying them.

**FA01-15 — Tests primarily prove source presence and mathematical utilities, not live topology.**  
Evidence: `.github/workflows/mentor-contract-checks.yml` uses `node --check` and `node --test tests/*.test.cjs`; `tests/active-song-contract.test.cjs` checks script order, strings, model accessors and invalid markers; mapping tests verify proportional math. No browser/integration gate exercises a shared playhead, cross-tab races, sample iframe transfer, or exact exported playback after clip placement.

## Required architecture before more frontend controls

Introduce **one authoritative project timeline** with pure data model and a shared transport controller:

1. **Immutable sources:** store original audio assets by stable IDs/checksums; no waveform or clip edit mutates these source bytes.
2. **Editable clip manifest:** each clip has a persistent `clipId`, `sourceId`, `trackId`, `sourceInSeconds`, `sourceOutSeconds`, `timelineStartSeconds`, `gain`, `mute`, `kind`, and explicit version. Derived clips are referenced as separate assets, not just download-only browser records.
3. **One timeline controller:** `seek`, `play`, `pause`, `stop`, `selectRegion`, `splitClip`, `moveClip`, `trimClip`, `setGain`, `undo`, `redo`. Waveform and transport UIs subscribe to the same state; one audio scheduler provides playback position.
4. **One mixer/export scheduler:** use the exact same clips and timeline offsets for audition and offline WAV rendering. Include aligned synth audio and source audio in the same graph; no implicit start-at-zero clips.
5. **Stable identity and transactional edits:** persistent `songId` distinct from source hashes, media asset IDs, metadata revisions, cross-tab conflict handling, and non-destructive snapshots. Stale browser tabs must not overwrite newer song data.
6. **Explicit editor adapter:** pass source IDs and precise sample/time selection to Samples & Sound; editor returns a derived asset and an optional insert/replace/append *operation* requiring artist confirmation.
7. **Portable project versioning:** preserve `ditty-project-v1` import; introduce a versioned clip manifest and asset mapping (new schema or carefully validated optional fields), with recovery of edited takes on another device.

```mermaid
flowchart LR
  S["Protected source assets"] --> P["Canonical project and clip manifest"]
  E["Editable synth notes"] --> P
  P --> T["One transport & audio scheduler"]
  T --> W["Song waveform/editor"]
  T --> M["Mixer"]
  T --> G["Section/beat map"]
  T --> X["Sample editor adapter"]
  P --> O["Offline export"]
  P --> A["Portable .ditty archive"]
  X --> P
```

## Recommended incremental hardening sequence

| Gate | Priority | Work | Proof required |
|---|---|---|---|
| FA02A | P0 | Implement canonical timeline model and stable media/clip identity; preserve existing archives | Unit tests for split, move, trim, offsets, undo, source preservation |
| FA02B | P0 | Connect shared waveform graph to the **same** play/seek/pause/mix engine | Browser tests: waveform click and transport track exactly one playhead |
| FA02C | P0 | Bind derived clips to positioned tracks and shared mix/WAV export | Exact sample/time export equivalence tests and original hash checks |
| FA02D | P1 | Integrate Composer patterns and Song Structure with timeline scheduling | Song bar boundaries/notes/playback align under 4/4; explicit meter limits |
| FA02E | P1 | Stabilize Samples handoff, clip insertion, single-song storage and cross-tab conflict policy | Browser/IndexedDB/iframe/refresh/restore tests |
| FA02F | P1 | Add real Chrome desktop/tablet regression gates and accessible editing controls | CI Playwright or equivalent plus human audio listening/visual QA |

## Immediate protective corrections

- Repair `original-studio.html` / `app.js` deferred-script dependency so the active song loads after `DittyActiveSong` initializes.
- Keep the existing separate original audio file exports and `.ditty` archives working throughout the transition.
- Add visible **Read-only waveform**, **Derived take**, and **Actual mixer clip** status distinctions until the canonical clip scheduler is connected.
- Avoid a broad replacement of UI markup or audio engines without an incremental source/transport test proving the new behavior.

## Verification limits

This audit inspected the exact code at the pinned main commit using live GitHub repository access; it is **not** a completed functional run in the artist's Chrome browser. GitHub Pages could not be opened by the available public site fetcher during the audit. No actual user recordings were opened, changed, copied, or uploaded; **this report introduces no runtime changes**. Findings describe directly evidenced code paths and potential consequences; race/memory/gesture behaviors need explicit real-browser reproduction.
