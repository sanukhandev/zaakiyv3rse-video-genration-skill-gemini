# Verification record

Historical V1 evidence: these artifacts predate the Anta 10% watermark and V2 work. They are not certification of the updated renderer.

Executed using Linux, Node 22.16.0, Chromium 144, FFmpeg 7.1.5. The isolated root container required the explicit no-sandbox option; normal local runs should use sandboxed Chrome under an ordinary user.

- 13/13 automated tests passed, including schema constraints, camera/easing, path restrictions, no-cue/silent audio, synthetic narration/music/cue mixing with sidechain, and green/red/luma video key frame preparation.
- Malayalam smoke: 540×960, 12fps, 2s, 24 frames, two workers, AAC/H.264; no sampled layout issues, fixed watermark verified. Sample video was silent by design.
- Native vertical 4K smoke: 2160×3840, 30fps, 0.5s, 15 frames, two workers; H.264/AAC, BT.709; no sampled layout issues. 1,072,048 bytes. Silent by design.
- Full six-second English demo: 14 sample frames rendered at 2160×3840 and contact sheet visually inspected; text staggering whitespace was corrected and preview rerun. Full 180-frame export not run.

The media preparation tests verify frame generation, not every possible chroma-key source or matte edge. Tests use synthetic audio, not a recorded narration. The two-pass size fallback, Windows/macOS binaries, third-party provider execution, long-form performance, and all animation combinations were not independently certified. No comparative speed benchmark was performed. Samples verify the pipeline rather than certify production readiness.
