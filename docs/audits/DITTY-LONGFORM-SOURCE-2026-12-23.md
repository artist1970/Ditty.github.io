# Ditty long-form recording capacity — guarded first increment

**Status:** PR for review, not a claim of successful 30-minute full-length rendering.

## Existing limits as audited

- Ditty's shared clip timeline already permits **3,600 seconds / 60 minutes**. No change to that limit.
- The portable project codec has a per-source limit of **64 MiB** and a two-source combined limit of **96 MiB**, even when the audio duration itself is under 60 minutes.
- Current Song IndexedDB stores base64-bearing portable project text, with a separate **208 MiB text limit** and revision-controlled saves.
- Edited take blobs have independent, smaller limits. The Samples & Sound Lab has a **three-minute** import cutoff and **32 MiB** sample limit.
- The offline synthesizer has a **four-minute** render limit. It allocates a full stereo output buffer and is not automatically safe to raise for 30-minute compositions.

## This incremental change

- Expand portable project source bounds to **128 MiB per original** and **192 MiB total originals**, with original-source SHA-256 verification retained.
- Expand Current Song text size gate to **336 MiB** to account for base64-encoded originals and existing maximum edited-asset payload.
- Keep project schema `ditty-project-v1`, timeline `ditty-timeline-v1`, revision guard, offline storage, all original takes, and rendering limits unchanged.
- Update source-capacity unit tests and add a capacity/integrity regression test.

## What this **does not** do

This does not make storage unlimited, nor guarantee that a large 30-minute WAV (often more than 128 MiB), a long synthesized score, or long edited export works. The existing codec embeds whole source files as base64 JSON; near-cap projects can consume multiple hundreds of MiB of memory during encode/decode. Browser storage quotas differ by device. No live original recordings were accessed or migrated.

**Do not scale further by simply lifting numeric constants.** Use binary-Blob-backed and streamable project assets, while retaining portable offline export with checksums, before attempting unbounded music sessions.

## QA prior to release

1. 10:01 / 20:00 / 30:00 compressed audio imports (≤128 MiB).
2. A deliberately oversized WAV is rejected clearly, without deleting/overwriting current project.
3. Two-track aggregate cap, base64 integrity, checksum mismatch, invalid file and quota failure.
4. Portable export/re-import, refresh restoration, revision conflict in two browser tabs.
5. 60-minute timeline remains valid, while upper bound still enforces ≤3,600 seconds.
6. Mac Chrome and representative tablet browser memory/performance; test failures leave earlier saved songs unchanged.
7. Multitrack, Sovereign Composer, Original Studio, Creative Circle and Sample Lab navigation works with longer tracks.

A later memory-bounded render/import milestone is necessary to deliver robust *all-format* 30-minute editing and export.
