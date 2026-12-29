# DITTY × THE REFRAIN — FA04 Tool Inventory, Availability & Interchange Boundaries

**Audited:** December 29, 2026. Repositories: `vervenveda/the_refrain.github.io` and `artist1970/Ditty.github.io`, both on `main` at audit time. Cross-checked the earlier `FA-MUSIC-01-ECOSYSTEM-TOPOLOGY-2026-12-22.md` and `FA-MUSIC-01-ACCEPTANCE-MATRIX-2026-12-22.md`. The audit uses source readback and route trees. **No user-owned recordings were accessed or transferred; no real-browser audio interoperability was claimed.**

## Executive answer

Ditty already offers protected Current Song storage, audio/timeline editing, a portable `.ditty` format, composition and tone review. The Refrain contains independent specialist workspaces that should remain operational: Recording Booth, Audio Editing Desk, Studio Highway, Vocal Transcription, Harmony's Haven, The Staff, Little Composer, My Song Project, Music Cloud, Music 101/201 and ARSHIF Music Hall.

The short-term safe integration is **discoverability**, contextual workflow links and explicit audio exports/imports. A cross-origin editable project bridge needs versioned adapters, checksum verification, consent, backup/restore and end-to-end audio testing before any automatic transfer.

## Tool-by-tool assessment

| Refrain route | Capabilities verified in source | Ditty overlap or complementary role | Safe first connection | Deeper future bridge |
|---|---|---|---|---|
| `apps/recording-booth.html` | Device enumeration/selection, MediaRecorder takes, local take recovery, save/export | Ditty Original Studio records and trims; Refrain booth offers richer input/recovery workflow | Open booth, export a source recording, explicitly import into Ditty | Provenance-preserving take package import |
| `apps/audio-editing-desk.html` | Independent original sources, edit/mix, waveform and source-preserving checkpoint; 30-minute decode limit | Ditty shares different clip/timeline model with `.ditty` codec | Export a Refrain rendered WAV then import as Ditty source, or reverse; originals remain separate | Adapter for source list + clip coordinates + immutable hashes + offline render parity |
| `apps/studio-highway.html` | Two Refrain-origin iframes switch Editing Desk and Harmony's Haven; sends a *rendered reference mix* on Refrain origin | No direct cross-origin Ditty runtime sharing | Open as a distinct Refrain workflow | Only after explicit origin-verified message contract and consistent state model |
| `apps/vocal-transcription.html` | Browser-local pitch/note detection, candidate-note editing, timed melody JSON | Ditty has tempo estimates, but no equivalent note-by-note melody extractor | Artist imports exported audio into this tool; saves melody JSON | Strict validated `timed-melody-v1` to optional composition/score import with original timing and manual review |
| `apps/pro-keyboard_index.html` | 88-key keyboard, instrument practice, audio import and internal Editing Desk mix handoff | Ditty composer has its own independent instrument render | Open tool; manually import an exported WAV | Versioned note/event exchange and verified soundfont licensing |
| `apps/the-staff_index.html` | Staff note editor, local save, playback | Ditty currently has no integrated formal staff editor | Direct launch; manual notation export | MIDI/MusicXML-like normalized interchange only after actual format support proven |
| `apps/composer_studio_index.html` | Independent Little Composer UI/arrangement state | Ditty Sovereign Composer already owns distinct composition JSON and rendering | Direct launch, preserve separate project | Compare real event schemas and implement test-only adapter |
| `apps/song-project.html` | Portable `.refrain` package, lyrics and files, SHA-256 integrity review, optional passphrase-encrypted `.rmc` backup and personal unsigned ownership declaration | Ditty portable `.ditty` includes originals and timeline; no `.refrain` compatibility | Export `.ditty` first; manually add copy to Refrain Song Project as a file | Verified read-only `.ditty` artifact ingestion into larger archive; never claim a `.refrain` import is a Ditty editor |
| `apps/music-cloud.html` | In-memory unlock and organization of private encrypted backup files, albums, masters, declarations | Not a commissioned remote music hosting service or account backend | Access with explicitly downloaded `.rmc` backup | Remote cloud/account service requires separate secure commissioning |
| `education/Music 101 Workshop_index.html` / `Music 201 Workshop_index.html` | Standalone foundational and advanced learning programs | Complementary training | Direct navigation | Optional contextual lessons inside Ditty; no implicit course account |
| `apps/ARSHIF_Music_Hall_Resources_Updated_index.html` | Historical/research content and curated music resources | Educational complement | Direct navigation | Contextual help links |
 
## Repository boundary and why simply embedding tools is unsafe

- Ditty: `https://artist1970.github.io/Ditty.github.io/`; indexed `ditty_active_song_v1`, revision-protected Current Song, `ditty-project-v1`, `ditty-timeline-v1`.
- Refrain: `https://vervenveda.com/the_refrain.github.io/`; `refrain-studio-highway-v1` storage, independent Refrain source projects, `.refrain` bundle and `.rmc` encrypted preservation container.
- IndexedDB and localStorage are browser-origin isolated. Refrain's same-origin `contentWindow` functions cannot read Ditty's storage and cannot be directly applied to a Ditty iframe.
- The Refrain Studio Highway exports an audible **reference mix** between its existing frames. It does not carry a fully editable Ditty graph.
- Uploading a source WAV into the next app loses *editable* metadata unless saved separately. A rendered mix is not equivalent to original sources + clip positions.
- Source package hashes, independent backups and verified restore are mandatory before automated migration or delete. No fake server storage, artist accounts, cloud sync or true lyric speech-to-text.

## Integration implementation stages

**FA04A — Discoverability now (this PR).** Put a clearly described 12-tool Refrain directory on the Ditty dashboard, link to it from Arrange. Keep each existing app and its native route, and state plainly that opening an external app does not share Current Song. All connections are normal hrefs, with no cross-origin JavaScript or additional storage.

**FA04B — One-way audio handoff.** Offer a source-safe *download* from Current Song (existing verified WAV extraction path), with contextual instructions to choose the file inside Recording Booth, Audio Editing Desk, Vocal Transcription or keyboard. Use no automatic upload or hidden iframe transfer. Test audio duration, sample rate, channels and byte integrity on import.

**FA04C — Structured composition and melody data.** Define `refrain-melody-v1` validation and a test-only adapter from Refrain timed notes into an optional Ditty composition/notation reference. Confirm note timing, units, MIDI range and handling of unsupported values; never overwrite existing composition without backup/confirmation.

**FA04D — Canonical editable project bridge (high risk).** Compare schema and checksums for Ditty `.ditty`, Refrain editor checkpoint and Refrain `.refrain` package. Build two-direction adapter with deterministic synthetic fixtures; require source SHA-256 identical pre/post and same playback/offline render. Abort on conflicts and keep both legacy formats supported.

**FA04E — Integrated Studio Highway & preservation.** Only after prior acceptance, design a unified cross-origin message protocol or stay with explicit files. Add optional one-click app transitions with user approval; never expose private audio to a new origin without explicit choice. Do not commission the separate account cloud by accident.

## Required QA gates

- Source audit, link-route test and JavaScript parser checks.
- Resolve latest GitHub Actions status before certifying main. Ditty Pages deployment and source-level tests are different from real browser audio acceptance.
- Synthetic WAV/M4A and `.ditty` fixtures, separate verified backup, offline original hash.
- Re-open exported Refrain edits as audible files, inspect project format incompatibility honestly.
- Mac Chrome + tablet, keyboard navigation, translator/ticker parity, no duplicate VNV header, no cross-origin postMessage without strict origin.
- 16px minimum body labels, 7px control radius, contrast in light/dark.
- Confirm local backup is **not** remote cloud sync, personal ownership statement is **not** governmental registration, and note estimation is **not** lyric transcription.

**Status:** Route inventory grounded in current repositories; FA04A cross-site links in proposed PR. FA04B–E are plans, not implemented or browser-certified.
