# DITTY-PRO01 — Fluid Song Structure and Recording Tone Controls

## Requested by owner
Return to a wider, automatically responsive Song Structure layout, with smaller gaps between page sections, and add professional recording controls such as bass, treble and other useful sound shaping options.

## Implemented
- Widen Song Structure's common centered section cap from 1100px to 1680px, with viewport-relative gutters; the hero, Current Song, arrangement sections, timeline and support share the same width authority.
- Reduce unnecessary margins and section gaps without collapsing form fields or moving audio tools.
- In Original Studio, add local-only **three-band tone controls** (180Hz bass shelf, 1.2kHz mid presence peaking, 4.2kHz treble shelf), optional gentle 3:1 compression, bypass, reset, audition selected passage, stop, and export a **separate processed WAV**.
- Use one `recording-tone.js` tone graph helper in the live audition and offline WAV rendering so they apply comparable settings. Keep original WAV export and original-file download untouched. The processing applies only to the new audition/export actions; it does **not** silently rewrite Current Song or the canonical mixed export.
- Validation: EQ ranges -12 to +12 dB, 3-minute selection bound for tone-processing, bounded offline buffer, fail closed on invalid values.
- All tone processing remains in browser. No uploads, credentials, third-party processing or new media/project storage.

## Limitations
- This first pro-audio increment is **recording-level preview and separate processed-file export**, not a persistent channel-strip mix applied to full multitrack exports. Automating live mix EQ, saving settings into the portable `.ditty` schema, mastering/loudness metering and clip-level dynamics would require a separate schema-safe future increment.
- Clipping is possible with aggressive boosts; users should audition at conservative volume, with no false loudness normalization claims.
- Frequency controls are tonal approximations, not a substitute for full linear-phase mastering.
- Recording audition is played from the decoded buffer through Web Audio; the original HTML player remains dry and independent.

## Browser acceptance before merge
1. Run `node --test tests/ditty-pro01-tone-layout.test.cjs` plus the full Ditty suite and real Chromium smoke.
2. Import a recorded WAV and an M4A into Original Studio; verify tone control sliders respond with dB readouts and each processed audition sounds different from dry.
3. Switch bypass on/off; verify the bypassed audition is dry. Stop audition, repeatedly audition, clear and import another file; ensure no stale playing nodes.
4. Export processed WAV; verify duration, channels, playable PCM and tonal change. Original recording download and Current Song remain byte-identical and separate.
5. Test empty file, invalid trim range, >3-minute selection, conservative listening levels, 16px+ controls, keyboard focus, Mac Chrome and tablet.
6. Verify Song Structure at 100% and zoomed-out, with the hero, Current Song, planned arrangement, action bars and support card aligned and vertically closer.

**Source and JS parser checks are not the same as live listening or CI. Do not declare production acceptance without the stated tests.**
