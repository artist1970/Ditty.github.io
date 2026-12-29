# DITTY-CTRL01 — Visual Timeline Controller (first increment)

## Scope

This adds **one additional visual editor** to the existing shared Current Song workspace, without introducing a second audio engine or project schema. A scrollable song timeline displays individual positioned regions for the source audio and saved takes. The musician can drag a region to change timeline start, pull its left or right edge to change source bounds, zoom the timeline, and optionally snap gestures to 0.1, 0.5, or 1-second increments.

All gestures are routed through **DittyTimelineModel.visualEdit** (a pure, validated, bounded function) and the pre-existing **commitTimeline**, **publishTimeline**, shared playback scheduler, project codec, and undo/redo. Original audio buffers are never mutated. The old clip list is preserved within an expandable summary and precise numeric input fields remain visible.

The component is part of the same shared panel used in seven Ditty pages, including the main landing and Song Structure. No new network calls, background audio processing, or additional IndexedDB stores.

## Explicit limits

This is **CTRL01A**, not a complete GarageBand-like track editor. Waveform rendering on the new clip regions, drag-playhead, cycle range looping, beat-derived snap, keyboard nudging of regions, and multitrack audio effects are **not implemented yet**. Existing source waveforms and transport remain immediately above the region editor. Snap is in *seconds*, not verified beats. Multi-touch gestures and tablet performance need live QA. Interactive regions can be selected by keyboard focus, but region editing is currently via pointer or existing numeric inputs, not arrow-key nudging.

## Test plan and acceptance

1. Run `node --test tests/ditty-ctrl01-visual-timeline.test.cjs tests/timeline-integration.test.cjs tests/timeline-topology.test.cjs tests/active-song-contract.test.cjs` and the full existing Node suite.
2. Chrome desktop 100%: import a copy of a WAV or MP3, watch the visual region appear, drag it 3 seconds, then play and export the mix. Verify the 3-second offset matches both and persists in the downloaded .ditty project.
3. Drag left edge inward 1 second; the right timeline edge must stay fixed. Drag right edge inward 2 seconds; verify shortened playback and exported WAV. Use numeric fields to confirm source in/out and at.
4. Change zoom and snap, test horizontal scrolling, 15-second and multi-minute files, undo/redo, track mute, opening a saved project, and original audio SHA-256 integrity.
5. Verify dark/light controls, responsive layout, pointercancel, tap interactions, focus rings and keyboard-accessible numeric fallback.
6. Test conflicting browser tabs and storage failures; visual edit should fail closed with a message and not overwrite another tab's project.

**Status:** Source written; browser acceptance and GitHub Actions CI have not yet been verified.
