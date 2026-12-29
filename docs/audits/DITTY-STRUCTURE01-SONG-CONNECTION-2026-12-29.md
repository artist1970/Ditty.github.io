# DITTY-STRUCTURE01 — Current Song to Song Structure bridge

## Reproduced source cause
The Current Song audio import stores its recording in the local portable project, but the Song Structure editor only restores a plan if that project already has a structure property. For a fresh recording it still shows the Intro / Verse / Chorus / Outro starter example.

## Repair
- A Connected Current Song card shows the active song title, source names, playable timeline duration, and separate estimated plan duration.
- An explicit Attach this arrangement button saves the current manually edited structure into the loaded .ditty project via the existing revision-controlled publishStructure method.
- Existing attached structure is restored automatically when there are no unsaved edits; dirty manual notes are not silently overwritten.
- Shared project-change notifications and page return refresh connection state; audio masters and clip timelines remain owned by the existing current-song engine.
- Existing VNV shell and light/dark CSS remain intact; the new connection card follows the same 1100px section width and readable controls.

## Honesty boundary
Uploading a recording does not automatically identify actual verse, chorus or bridge locations. Artist-entered bars and tempo are not verified beat detection. Section tile navigation remains approximate until a real audio alignment workflow is added.

## Required browser acceptance
1. Without a Current Song the attach button is disabled.
2. Import real audio in Current Song. The lower connection card identifies the song and shows the audio duration alongside the different estimated arrangement duration.
3. Edit a section, attach it, download the current .ditty project, inspect the structure, and verify original audio and positioned timeline remain unchanged.
4. Refresh and reopen; verify attached plan returns without duplicates.
5. Change manual notes without attaching and switch recordings; ensure unsaved notes are not overwritten.
6. Confirm replacing an existing attached plan asks permission; stale cross-tab saves fail closed.
7. Test mobile/desktop, light/dark, keyboard navigation, browser storage errors, and original sample waveform/mix exports.

Status: source-level changes and tests written; not yet signed off with actual user audio or live browser testing.