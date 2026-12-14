# DITTY-FA02 · Five-Bubble Repair Receipt and Browser QA

**Base:** `main@bd0602dfaedbb574a8aa81d2880cb9be65eac205` after PR #20.  
**Related read-only evidence:** `DITTY-FA01-SONG-GRAPH-TOPOLOGY-2026-12-13.md` (PR #21).  
**Implementation:** PR #22 `feat/ditty-fa02-unified-song-timeline`; do **not** merge until review and real-audio browser QA.

## Implementation topology

| Bubble | Before | New module/wiring | Review proof |
|---|---|---|---|
| FA02A | Two source waveforms, derivative WAV downloads only | `timeline-model.js`, validated positioned source clips, split/move/trim/gain/mute/remove, bounded undo/redo | Split/move/trim pure tests; no source-file mutation |
| FA02B | Independent waveform preview and Multitrack transport | `timeline-audio.js`, shared Song Transport, `as-song-seek`, waveform pointer seek, Multitrack play/stop/seek adapter | Test live vs offline `schedule`, Chrome audio/time slider |
| FA02C | Split clips ignored by export | Multitrack/export use same scheduled clips; edited WAV take assets hashed in compatible `.ditty` archive | Archive SHA-256 round-trip; audio export review |
| FA02D | Graph sections, synth clips and source audio differ | `timeline-align.js` projects time signature/tempo bars; section buttons seek current song; Composer preview vs song play distinguished | Meter math and UI contract tests; actual sync remains an estimate |
| FA02E | Recorder restore executes before dependency, non-atomic saves | DOMContentLoaded gate; stable song identity; single IndexedDB write transaction with revision check, guarded autosave; Samples explicit insert | Stale tab rejection, preserve original and take files; browser refresh/two-tabs |
| FA02F | Syntax contracts only | New `timeline-integration.test.cjs` and `timeline-topology.test.cjs`, CI path coverage for changed engine and recorder | GitHub Actions green plus remaining real Chrome QA |

## Manual Chrome acceptance matrix

Use a **copy of a recording** and download a `.ditty` backup first.

1. **Audio import:** open Current Song on Ditty dashboard, choose Import music or audio; select a medium WAV and an M4A, ensure waveforms decode and names/durations match the original. Repeat with corrupted audio; current project must remain intact.
2. **Playback graph:** click/tap waveform, confirm the Current Song playhead slider seeks; press Play song/Pause/Stop and verify position changes match audible playback. No duplicate sound from the independent Multitrack transport.
3. **Real clip move:** in Positioned timeline clips, set a clip's Timeline start to 2.00 seconds; press Apply clip changes. Audition for two seconds of silence before the clip, then export timeline mix WAV and verify the same silence appears before the music.
4. **Split/trim/mute/undo:** split a source clip at midpoint; move the second half later, mute and unmute, trim in/out; verify the audio changes match the visible coordinates. Undo/redo must restore the arrangement. Source WAV and SHA-256 in the downloaded project must remain unchanged.
5. **Multitrack parity:** open same current song in Multitrack without import. Its Play, Seek and Export Mix must follow the graph's moved/split clips, not an old start-at-zero source playback routine.
6. **Samples handoff:** select a three-minute-or-shorter source passage, choose Edit selection in Samples. Perform a non-destructive fade, export WAV and use Save edited passage to current song. Approve the insert; verify an edited take appears in the positioned timeline and is audible in the mixed export. Reopen the downloaded `.ditty` project and confirm the edited take and its SHA-256 are preserved.
7. **Composer/structure:** in Song Structure, click a section tile and verify the shared song playhead seeks to its *estimated* start; in Composer, compare Preview selected pattern vs Play current song. There should be no claim of verified beat alignment when the imported song differs from the tempo plan.
8. **Concurrency:** open two Ditty tabs and edit/save concurrently. A stale revision should result in an explicit error instead of destroying another tab's edits; refresh and reopen newest project. Use a large WAV to assess responsiveness and browser storage quota notices.
9. **Recorder dependency:** open Original Recorder after saving current song in dashboard. Confirm its original audio autoloads after scripts initialize, even on hard refresh; the protected original recording must remain unchanged.
10. **Mobile/assistive controls:** test responsive horizontal waveforms, tab navigation through Start/End/Split/Clip values, visible focus, minimum 16px fonts, reasonable waveform slider touch gestures and screen-reader status announcements.

## Remaining limitations and sign-off rules

- The default song section-to-audio mapping uses artist-declared tempo/meter, not beat/onset detection or sample-accurate section labels. Pattern preview uses a separate synth engine; only the **current-song playback** uses the new shared source clip scheduler.
- Audio only stays local to the originating browser/device, not synchronized across devices. Exported `.ditty` files contain unencrypted original recordings and edits; users must safeguard backups.
- An automated Chromium integration runner has now been added through `.github/workflows/timeline-browser-smoke.yml`. It uses a generated WAV, never user files; it checks import, the moving playhead, clip placement and split persistence, WAV export, Multitrack/Composer restoration, a targeted Samples import, and a portable edited take. On commit `0d3db3f0eb52670ef2b8b0482af67af480d87285`, [Chromium smoke run 49188305366](https://github.com/artist1970/Ditty.github.io/actions/runs/49188305366) and [source/model tests 49188305320](https://github.com/artist1970/Ditty.github.io/actions/runs/49188305320) both **PASSED**. Browser automation passing remains *insufficient* for production sign-off without actual Chrome on Mac and artist audio listening. Audio rendering timing and generated sample output must be confirmed on a representative Mac Chrome device before merging.
- While the shared graph can position/trim/mute source clips, this remains an incremental workstation rather than a complete professional DAW: no automatic beat/time stretch, loop-aware MIDI source regeneration, waveform zoom editor with draggable edge handles, or multi-device cloud sync.

## Verified automation receipt (synthetic audio)

- **Chromium automated browser smoke:** PASS — [run 49188305366](https://github.com/artist1970/Ditty.github.io/actions/runs/49188305366).
- **Node contract, model and archive integrity tests:** PASS — [run 49188305320](https://github.com/artist1970/Ditty.github.io/actions/runs/49188305320).
- **Head commit under test:** `0d3db3f0eb52670ef2b8b0482af67af480d87285`.
- **Live artist Mac Chrome QA:** NOT RUN. Do not equate synthesized test media with real-recording verification.
