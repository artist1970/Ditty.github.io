## DITTY-SHELL03 · Song Structure visual refinement

This incremental Song Structure layout upgrade follows the artist's two December 29 screenshots after canonical shell stabilization. It keeps the approved ticker stack, VNV header/translator, breadcrumb, charcoal/cream hero, lower toolbars and local-first audio behavior.

- **Theme switch** mounts within the canonical VNV page-actions row beside Studio, Multitrack and Creative Circle; the common controller continues to use the existing saved light/dark appearance and falls back to old headers on Ditty pages not yet migrated.
- **Hero typography** removes the internal `DEV02` prefix from public view, prominently presents **DITTY**, then **ARRANGEMENT PLANNING**, followed by the existing **SONG STRUCTURE** title.
- **Current Song** title and project actions become a compact, wrapping horizontal toolbar, preserving every existing input ID and all associated audio/storage event handlers.
- **Light appearance** corrects dark text inherited by button-like labels (e.g. Import music or audio / Open project) on charcoal backgrounds; normal field labels remain dark. Hidden native upload inputs remain hidden instead of consuming vertical space.

Only `song-structure.html`, the shared theme-toggle mount preference, current-song panel markup and scoped `ditty-vnv-shell.css` presentation are changed. The shared panel's actual controllers and the other Ditty page layouts remain intact.

**QA gate:** `node tests/ditty-shell03-layout.test.cjs`, `node tests/ditty-appearance-toggle.test.cjs`, `node tests/ditty-shell.test.cjs`, plus existing current-song/audio regression tests. Confirm real-browser light and dark modes, theme toggle placement, keyboard access, disabled controls, file import, and wrapping at tablet/mobile widths. No actual browser audit claimed yet.

---

## DITTY-REVIEW01 · Finished Song Review (incremental, local-first)

A new `release-review.html` workspace accepts a finished browser-decodable audio recording and locally computes simple RMS-energy window rankings. It helps the artist audition promising 12-second excerpts, choose their own in/out times, and download a JSON review sheet with song title, clip boundaries, lyric/punchline note and short-video caption. **The audio is never uploaded, edited or included in the notes file.** High-energy segments are not verified hooks, lyric recognition, engagement forecasts or evidence of virality. The artist remains the editor.

This small feature is intentionally separate from the canonical `timeline-audio.js` and existing source-protection system; it does not change multitrack playback, portable .ditty projects, or Original Studio.

**Limits:** Files up to 128 MiB; decoded analysis up to 15 minutes (browser RAM can still be limiting). No video import/export, speech-to-text, actual AI listening, social analytics API, accounts or one-click publishing. Run `node tests/release-review.test.cjs`, then validate with real WAV/MP3 audio in supported browsers before release.

### Recommended next increments

1. REVIEW02: wave display, artist bookmarks, passage A/B comparison, separate (non-destructive) WAV clip export and safe local .ditty review-file import.
2. REVIEW03: opt-in local or self-hosted transcription and manual lyrics alignment; never advertise subjective lyric or hook knowledge from energy measurements.
3. VIDEO01: video import and synchronized timeline playback, waveform-based cut markers, bounded render and separate MP4/WebM export with device capability checks.
4. RELEASE01: artwork, credits, licensing, captions, thumbnails, metadata and accessible export bundle.
5. PUBLISH01: authenticated handoff to My Music, rights confirmation, approval gates, moderation, and provenance-safe analytics; no GitHub Pages secrets or fake publishing buttons.

---

# Ditty

**Your voice. Your music. Your creative freedom.**

Ditty is a local-first music creation studio within The Refrain and Verve N Veda.

## DITTY-FA02A–F · Canonical Song Graph and Five-Bubble Repair (review branch)

After the [FA01 forensic audit (PR #21)](https://github.com/artist1970/Ditty.github.io/pull/21), the Current Song waveform and Multitrack now use a **shared positioned-clip timeline**. Original recorded audio is immutable. The new `timeline-model.js` defines source IDs, source-in/source-out, a timeline start, per-clip gain and mute, with split, move, trim and optional undo/redo. The `timeline-audio.js` scheduler uses those same clip coordinates for Web Audio playback/seek and offline mix export, so a clip moved on the graph should be moved in the audible mix as well.

**Workflow:** Import WAV/M4A/MP3 or a saved `.ditty` archive. Inspect the real waveform in Current Song, choose a clip from *Positioned timeline clips*, set Timeline start, Source in/out, Clip level and mute, then **Apply clip changes**. Use **Undo** or **Redo** for clip arrangements, **Split into two clips** at a source-coordinate marker, and **Export timeline mix WAV**. The full original waveform remains a source; the editable positioned clips determine arrangement playback. Multitrack has its main transport and WAV exporter directed to the same scheduler.

The Samples & Sound lab still applies local waveform processing; **Save edited passage to current song** now asks for confirmation before adding a new positioned take to the portable project, without replacing the original recording. The `.ditty-project-v1` archive remains backwards compatible but can optionally store the new validated timeline and edited WAV files with SHA-256 checksums. Edited audio is capped at **16 MiB per take / 48 MiB total**; individual manual exports still have their separate 32 MiB limit, and whole-song WAV export is bounded at 160 MiB and 15 minutes at ordinary stereo sampling. The browser's source and quota limits still apply; archive text can grow to approximately 208 MiB with a large collection of assets.

Song Structure section tiles and the Composer's **Seek to section** button now direct the **shared current-song playhead** using an explicitly estimated meter/BPM section start, not fake beat-detection. The Composer distinguishes **Preview selected pattern** (independent synthesizer preview) from **Play current song** (the same original/positioned audio transport as the graph). Synth note generation still needs explicit rendering to become an audible Multitrack layer; section estimates are not guaranteed to match an imported recording's true verse/chorus boundaries.

Storage: the browser's IndexedDB project store uses a stable song ID and readwrite revision-checked transactions for guarded updates. Multitrack's queued autosaves capture the revision at the time of scheduling. Old tabs with stale revisions are rejected rather than silently overwriting newer projects; keep a downloaded backup. The Original Recorder no longer attempts restore until the shared storage dependency has initialized.

**Verification status:** automatic Node model/syntax/contract/portable archive tests must pass; actual Chrome music audition, edits, export, browser memory behavior and parent/child iframe loading still require real-device QA. This is a large opt-in integration PR, not a claim of completed production browser certification.

## DITTY-UI02 · Sovereign dashboard front door

The `index.html` landing page has been redesigned using the **artist-supplied Sovereign Music Studio HTML** as its visual and information-architecture reference. It uses the dark charcoal/gold palette, top header, left navigation, full-width studio overview, arrangement/track preview, composition instruments, sound, mixing, mentor and project-library sections. Body and controls have been raised to at least 16px for readability.

**Important distinction:** the supplied file contains an independent, experimental single-page sequencer and JSON/localStorage project model that are **not equivalent** to Ditty's source-preserving `.ditty` codec. The earlier UI02 increment adapted the landing-page design while keeping its synthesizer as a distinct workspace. **CORE01 now links the two systems through a validated editable-composition bridge and a generated third mixer layer.** Dashboard track blocks remain illustrative, not a live audio timeline.

The previous `index.html` is preserved byte-for-byte as [Original Studio](original-studio.html), retaining its `app.js` recording, trimming, waveform and export controls. The existing [Multitrack](multitrack.html), [Song Structure](song-structure.html), and [Creative Circle](creative-circle.html) continue unchanged. The new dashboard contains no external AI inference call or invisible upload. The independent Sovereign Composer uses local browser audio and may store its JSON composition in browser localStorage; it does not upload data. CORE01 introduces that bridge without replacing the protected original-audio engine. Further waveform clip editing, time-stretching, shared sample storage and live generative mentorship require separate verification.

## DITTY-AUDIO01 · Import ordinary music recordings directly

The shared **Current Song** desk now has two deliberately distinct file pickers: **Import music or audio** accepts common recording files (WAV, MP3, M4A/AAC, FLAC, OGG, WebM and AIFF where the browser can decode them); **Open saved .ditty project** loads a complete portable Ditty archive. Imported music defaults to the **Instrumental / full song** track. An explicit role selector can instead designate the file as **Original vocal**. Artist confirmation is required when adding audio to an existing song or replacing an existing track, and the vocal-source lock cannot be bypassed. Song structures, editable composer patterns, other original recordings and mix settings remain attached.

Before storing, the browser attempts to decode the selected audio file and verifies the original unchanged bytes in the source-preserving `.ditty` project. A browser decode failure explains the limitation and retains the existing project. Audio support depends on local browser codecs; converting an unsupported format to WAV or MP3 is a fallback. No audio is sent to a server.

Original recording limits have been increased from **32 MiB per source / 48 MiB combined** to **64 MiB per source / 96 MiB combined** so larger WAV files can be imported; the browser local archive ceiling is 144 MiB of project text. This does not increase the separate 32 MiB limit on individual edited WAV clips or the Samples editor's limits. Larger original audio consumes substantial device memory, and local IndexedDB quota may still reject storage. Always download your `.ditty` project for a durable backup. Older archive files remain readable.

## DITTY-CORE03 · Persistent Current Song and Shared Track Desk

The **Current Song** waveform desk is now available on the main Ditty dashboard, Sovereign Composer, Samples & Sound Design Lab, Multitrack, original voice recorder, Song Structure and Creative Circle. It automatically restores the current source-preserving `.ditty` song from **same-origin IndexedDB on the same browser/device**. This is *automatic loading*, not uploading to a server. Artists may use **Open .ditty song** on any page to switch projects, and **Download current song** to keep an offline backup. Browser storage is limited by the device's quota, is not encrypted, and can be cleared by browser privacy settings.

**Track platform:** original voice and imported instrumental are shown as separate actual decoded waveforms (with a synthesizer-composition indicator when attached). Click a track, choose selection start/end or drag across its waveform, preview the passage, export a new 16-bit WAV, or **Split into two clips** using a user-chosen time. Split and exported clips are **derived copies**—the original recordings are not changed. Derived WAV takes are stored separately in the local browser with a 32 MiB per-clip limit and at most 20 takes per song. Their download and deletion controls are available across pages. Synth patterns remain editable within Sovereign Composer; a rendered synthesized track is not automatically embedded as a source waveform.

**Cross-workspace continuity:** importing a voice/instrumental or opening/saving a project in Multitrack updates the Current Song store; reopening Multitrack restores those originals, gain/mute, attached structure, composition and source lock. The composer loads the active editable composition when opened and updates it in the unified project when the artist uses **Save project**. Song Structure loads the active song plan automatically and writes it back to the shared project when **Download structure** is selected. The original recorder auto-loads the current vocal source; new microphone takes can be saved separately as derived WAV clips, never overwriting the original vocal. Other tools display the Current Song desk without changing existing audio engines.

**Targeted editing:** select a voice/instrumental passage on any page and click **Edit selection in Samples**. The selected source time range is passed through the same local session and loaded into the Samples & Sound lab (limited to 3-minute passages). The editor can export the altered WAV and now has **Save edited passage to current song**, which creates a new derived clip instead of silently replacing the source. Audio editing in Samples remains separate from the Multitrack live mix until the artist deliberately imports or uses the saved clip.

**Hash correction and caching:** a legacy link containing `#page-samplesLets` is normalized to the actual Samples page; the embedded editor URL is cache-versioned. The latest code replaces the old import/sliders preview with the full waveform laboratory after the site deploys and the browser refreshes.

**Boundaries:** session persistence is per origin, browser and device, with no cloud sync or network upload. Sample editor IndexedDB library is still separate from the Current Song derived-clip library. Splits are nondestructive copy slices, not arbitrary draggable waveform clips on a unified multitrack arrangement timeline; advanced clip positioning, time stretch, multi-device sync, and offline storage quotas are future integration work. Back up your downloaded `.ditty` projects and WAV files. Browser testing with real audio and storage permissions remains essential.

## DITTY-UI03 · Samples & Sound Design Lab

The artist-supplied `samples-sound-design.html` replaces the basic **Samples & Sound** experience in the Sovereign Composer. The existing composer navigation embeds the new waveform sample editor in an adaptive same-origin frame; it also provides a direct **Open sample lab** link for full-page editing. The main Ditty dashboard points to both entry points. All other composer, multitrack, original voice recorder, Harmony’s Haven instruments and project pages remain intact.

The uploaded sample lab includes: local audio import and waveform preview; selection markers and zoom; crop/delete/silence, normalize, fades, reverse and DC removal with session undo/redo; playback gain, speed/pitch, pan, filters, compression and reverb controls for **audition only**; simple even/transient slicing, selection/region exports; 16-bit WAV output; and an **IndexedDB** local sample library with load/download/delete operations. Exported WAV contains applied buffer edits; live audition-effect settings are **not** automatically printed into exports. The imported source file is left unchanged.

Hardening for this integration: 16px minimum interface text, 7px corners, safe markup of user-provided region labels, embedded import/save controls, responsive frame sizing, up to 32 MiB input files, mono/stereo samples of up to 3 minutes, and up to 8 in-memory undo states. Local sample-library data is device/browser-specific. Samples are **not** automatically added to Sovereign Composer pattern JSON, included in source-preserving `.ditty` archives, or transferred between devices. To use an edited sample in Multitrack, export WAV from the lab and explicitly import the WAV into the instrumental source track.

This increment replaces only the requested **Samples & Sound** section, not the entire Ditty application. Browser audio, IndexedDB, waveform gesture, WAV export, rendering, and mobile responsiveness still require real-device testing.

## DITTY-CORE02 · Harmony’s Haven instrument integration

The [Sovereign Composer](sovereign-composer.html#page-instruments) now exposes the same 21 instrument choices mapped in the [Harmony’s Haven 88-key keyboard](https://vervenveda.com/the_refrain.github.io/apps/pro-keyboard_index.html), in addition to Ditty’s six original local synthesized sounds. The imported instrument identifiers use the hh- prefix so older Ditty synth projects continue to load unchanged.

The shared palette includes Grand Piano, Spinet Piano, Electric Piano, Organ, Classical Guitar, Steel Guitar, Upright Bass, String Ensemble, Choir Aahs, Flute, Clarinet, Alto Sax, Trumpet, Trombone, French Horn, Xylophone, Marimba, Vibraphone, Music Box, Tubular Bells and Piccolo.

**Sample behavior:** By default, all new options use locally synthesized tone approximations, with no remote sample requests. When the artist explicitly checks Use Harmony’s Haven soundfont samples, selected instrument notes are requested from the MIDI.js Soundfonts FluidR3_GM service at gleitz.github.io. If requests fail or a note is unavailable, Ditty retains synthesized fallback audio. The shared offline render in Sovereign Composer and Multitrack can also use sampled notes with separate opt-in controls. It requests no more than 64 unique note samples per render, fetched in batches of four, and has a 96-note cache and timeout safeguards. Soundfont files are not included in the repository or stored in the portable Ditty project.

**Attribution:** The instrument-to-folder mapping follows the source at vervenveda/the_refrain.github.io/apps/pro-keyboard_index.html. The optional sample library is [MIDI.js Soundfonts / FluidR3_GM](https://gleitz.github.io/midi-js-soundfonts/), attributed to Frank Wen and listed by its publisher as Creative Commons Attribution 3.0. No samples have been re-hosted in Ditty.

**Boundaries:** The original 88-key performance, recording and notation interface still lives at Harmony’s Haven, which is linked from the composer. Ditty integrates its instrument choices and optional sample playback into the composer and three-layer mixing/rendering paths. This is not a new physical MIDI input system. Sample mode requires network access and browser cross-origin permission, and imported audio recordings remain local and protected. Verify all sampled instrument auditions, local fallbacks, offline WAV export and .ditty archive round-trips in a browser before declaring the feature production verified.

## DITTY-CORE01 · Shared audio and composition project (integration pilot)

The Sovereign Composer and the original-audio Multitrack Studio now share a validated editable composition schema. The [Sovereign Composer](sovereign-composer.html#page-export) can download a `.ditty-composition` file, or extract its composition from a source-verified unified `.ditty` project. The [Multitrack Studio](multitrack.html) can attach this editable composition alongside original vocal and instrumental files, song-structure notes, source SHA-256 checksums and synth layer mix settings, then save everything in **one** portable `.ditty` project. Opening that project restores editable patterns and lets the artist re-render the synthesized layer. Existing legacy `.ditty` archives lacking composition or synth settings remain compatible.

**Actual shared audio playback:** the attached composer patterns can be rendered on demand by the local browser into a separate **third synth layer**. The artist can play voice, imported instrumental and synthesizer together, mute/adjust individual levels, and export a combined WAV from Multitrack. Original voice and imported instrumental bytes remain protected; synthesized audio is **regenerated from stored editable note patterns** rather than embedded as a new source file. There is also a standalone synth WAV export in Sovereign Composer for portability. Rendering supports up to four minutes and 12,000 note events; complex synth arrangements may require a capable device. Synthesized tones are browser oscillator approximations, not AI-generated recordings and not guaranteed sample-for-sample identical across the two rendering paths.

**Important limitations and boundaries:** all three layers begin at 0:00; there is no waveform clip sequencing, automatic beat alignment, tempo/time-stretch matching, stem extraction, live generative AI, or synchronized mentor conversation. The composer contains a legacy separate JSON/localStorage project path for compatibility; use the new validated bridge to include it in the `.ditty` audio archive. Its external imported sample audio is not embedded in the composition JSON and is not part of synth rendering. Time signatures other than 4/4 remain approximate for synthesized pattern playback. Export limits and available browser memory apply; recordings remain unencrypted inside `.ditty` downloads and must be stored safely. This is an integrated, locally rendered pilot requiring browser QA on real recordings.

### Bridge workflow

1. In Sovereign Composer, create patterns and download **Editable composition** from Export & Library.
2. In Multitrack, import the original vocal, optionally another instrumental, and attach that composition. Click **Render attached synth arrangement**.
3. Play and balance all three layers, then export a combined WAV or save a unified `.ditty` project with the original recordings and editable patterns.
4. To revise an existing archive, open its `.ditty` file in Sovereign Composer to recover the editable patterns; render and attach updated composition in Multitrack for a new mix.

## DITTY-01 · First working studio

The preserved `original-studio.html`, `styles.css`, and `app.js` provide:
- Import and play browser-supported audio files.
- View a waveform, choose a start/end range, preview the selection.
- Export selected audio as 16-bit PCM WAV or download the unmodified original.
- Record from a microphone (HTTPS or localhost and permission required).
- View links to the existing Refrain music apps and mentor public repositories.

The recording and trim operations run locally inside the browser, without app-managed uploads or remote generation. **Audio exists only in session memory**; download it before closing. No cloud backup, autosave, AI enhancement, or speech-to-song generation is active.

## DITTY-02 · Two-track arrangement

Open `multitrack.html` to import one vocal and one instrumental recording. Adjust their individual levels, mute, preview and export a new stereo WAV using local browser audio rendering. Source files remain unmodified. The two original-audio tracks begin at 0:00; CORE01 can now add a third locally synthesized layer. Audio projects can be saved and reopened, but there are no timeline offsets or remote AI instrumental generation. WAV export is limited to 20 minutes and can use substantial memory.

## DITTY-DEV01 · Portable projects and source protection

[Multitrack](multitrack.html) now supports a downloaded `.ditty` JSON project that embeds the **unchanged original voice and instrumental files** alongside each track's gain/mute settings. On import, the original byte content is rechecked with SHA-256 before decoding. Project save/open is local only; a project is **not** an online backup. Limit: 64 MiB per source file, 96 MiB combined. The vocal source can be locked against accidental replacement; it remains mixable and can be muted. The artist can undo/redo volume and mute adjustments within the open session; these temporary undo steps are not stored in the downloaded project. Import replaces the entire loaded session, so download a project before opening another. Browser compatibility and real-audio round-trip testing remain required. No AI generation or source transformation is introduced.

## DITTY-DEV02 · Song Structure Studio

[Song Structure Studio](song-structure.html) is a **local planning workspace** for intros, verses, choruses, bridges, solos, instrumental breaks, and outros. Each section has a type, name, bar count and creative notes. Sections can be moved, duplicated, added and removed without touching any audio. Artists may manually download and reopen a versioned `.ditty-structure` JSON plan. Duration is only a basic musical estimate. The structure file can be attached to the audio `.ditty` project and does not edit, move, or generate audio clips. No autosave or AI generation is implemented. Run source-level tests with `node --test tests/song-structure.test.cjs`; browser QA is still required.

## DITTY-DEV03 · Unified audio and song structure projects

The [Multitrack Studio](multitrack.html) can now attach a separately downloaded `.ditty-structure` file and include that validated plan directly inside a portable `.ditty` audio project. Reopening the project restores the original audio source bytes, mix settings, vocal-source lock, and the optional song plan in the same import operation. Legacy `ditty-project-v1` projects without a structure attachment remain supported.

To edit a structure: open the [Song Structure Studio](song-structure.html), save the updated structure, then attach it again in Multitrack. The **Download attached plan** button retrieves the embedded plan for subsequent editing. This workflow requires deliberate file transfers; there is no invisible cross-page synchronization.

**Privacy:** local-only; no uploads, accounts, model training or voice transformations. A `.ditty` file contains unencrypted original audio and potentially personal lyrical notes. **Limits:** 64 MiB per source, 96 MiB combined audio, 125,000 characters of structured plan data. Song structure remains a descriptive plan, **not an audio timeline**, and never rearranges or changes recordings. The existing source lock still applies. Real-browser import/export tests remain necessary.

## DITTY-DEV04 · Visual arrangement timeline

The [Song Structure Studio](song-structure.html) now includes an accessible horizontal **visual song map**. Each section is drawn proportionally to its planned number of bars, with starting-bar markers, a section label, and a direct jump to its editable section card. The map updates when sections are renamed, resized, added, removed or reordered. The layout scrolls horizontally on smaller screens.

The visualization is **not** a waveform, a synchronized playhead, an AI-generated arrangement, or an audio editor. Clicking a section navigates to its text editor; it cannot modify a recording. The existing `.ditty-structure` schema and unified `.ditty` project files are unchanged. Readable source-level tests cover section span calculations and the non-destructive model; visual, keyboard and browser interaction verification remain outstanding.

## DITTY-DEV05 · Proportional playback song map

[Multitrack Studio](multitrack.html) now displays attached song-structure sections as clickable proportional blocks along the loaded audio duration. A simple marker highlights which **estimated** section corresponds to the existing playback position. Clicking a section seeks the existing local playback slider; this pauses playback if it was active, following the current transport rules.

**This is a proportional projection, not beat tracking.** Ditty scales the plan's bars over the longest loaded track, regardless of actual musical timing, silence, tempo changes, or vocal phrasing. It never analyzes, replaces, moves, edits or synchronizes audio to bar boundaries. The original files, the `.ditty` schema, lock settings and artist notes are untouched; mapping happens entirely in memory. Tests cover bar-to-duration calculations; live browser QA remains outstanding.

## DITTY-DEV06 · Artist-placed timing anchors

In the [Multitrack Studio](multitrack.html), an artist may mark the beginning and end of the planned song at the existing playback position. The attached structure is then projected proportionally **between those two positions**, rather than across the entire audio file. This is a **manual visual guide only**; it does not detect beats, align musical phrases automatically, crop or modify files, change the playback engine, or alter the audio project format. Invalid or reversed anchor positions are rejected. Anchors are session-only; they are reset when source audio or the attached structure is replaced and are not included in portable `.ditty` files. Reset visual alignment returns to the full-recording estimate. Run tests with `node --test tests/manual-alignment.test.cjs`; browser testing remains outstanding.

## DITTY-DEV07 · Opt-in local tempo estimate

In [Multitrack](multitrack.html), the artist may explicitly request a tempo estimate from a selected, already decoded vocal or instrumental track. The estimator calculates a simple local transient-envelope autocorrelation over at most 120 seconds, restricted to approximately 60–180 BPM. It reports the estimated BPM and a **periodicity similarity** score (not a calibrated certainty percentage). Silent or unconvincing material returns no estimate. Sparse vocals, half-time/double-time grooves, complex percussion, and free-tempo music may produce inaccurate results.

**Nothing is uploaded or altered.** The estimate does not change manual alignment, audio mixing, song structure, project files, or source recordings. It is not beat transcription, automatic structure identification, AI music generation, or verified BPM detection. Source-level tests cover periodic clicks, silence, invalid data, and non-mutation; live browser QA remains outstanding.

## Creative Circle — artist-approved mentor planning

The [Creative Circle](creative-circle.html) allows the artist to opt into Eiren (lyrics), Moirai (music) and/or Zelle (visuals) and prepare a downloadable local text handoff. **No live AI mentor conversation or remote integration is active**. See [integration boundaries](docs/creative-circle-integration.md).

## DITTY-AI02 · Integration readiness panel

The Creative Circle now includes an offline, evidence-based mentor readiness display for Eiren, Moirai, Zelle, Creative Spark, AIPCore, and PIDCore. This panel reads only a local static register; it makes **no network requests**, checks **no live service availability**, and sends **no artist content**. The entries record the results of [DITTY-AI01](docs/ditty-ai01-mentor-connectivity-audit.md), not active AI connections. The static contract checks may be run with `node --test tests/mentor-readiness.test.cjs`; browser QA and actual mentor authorization remain separate future gates.

## DITTY-AI03 · Approved public knowledge references (pilot)

Inside [Creative Circle](creative-circle.html), an artist can deliberately load the published Eiren, Moirai or Zelle Q&A collection and search matching answers **locally**. No user-entered question is submitted to the publisher; the network request retrieves a fixed public JSON library only on click. Displayed answers are labelled as approved public references, not generated replies or live mentor chat. Only schema-compatible, individually approved entries are displayed. Source format audit: [DITTY-AI01](docs/ditty-ai01-mentor-connectivity-audit.md). Run static checks with `node --test tests/public-knowledge.test.cjs`. Actual browser/CORS, mobile and offline fallback verification remains outstanding. This feature does not generate music or contact an AI inference service.

## Artist boundaries

Moirai is the Music Mentor of The Refrain; Zelle specializes in visual art direction. Eiren's songwriting reflection role is distinct. Future AIPCore/CORE, PIDCore, and Creative Spark integration requires a verified authorized interface. No internal CORE or private credentials are copied into this public repository.

Ditty-01 does not alter original imported audio. No voice cloning or vocal resynthesis is implemented.

## Testing

Open via GitHub Pages or localhost, import a WAV, inspect the waveform, set a trim range and export; use a secure browser context to test mic recording. Test desktop/mobile format compatibility and manually confirm no network calls from studio features.

## Roadmap

DITTY-02: basic two-track mixing implemented; durable local project files, reversible effects, advanced timelines and automated browser regression tests remain future work.
DITTY-03: opt-in licensed instrumental generation with voice protection.
DITTY-04: verified mentorship and ecosystem adapters.

© 2026 Jennifer Kay Pearl. All rights reserved.
