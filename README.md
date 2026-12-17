# ZaakiyV3RSE Video Skill v1.0.0

JSON-first multilingual motion graphics with a deterministic Chromium/CSS/SVG 2.5D compositor and FFmpeg media pipeline. The AI produces a composition; the engine executes it. No arbitrary scene-code generation, external media downloads, model credentials or Node package dependencies are required for local rendering.

## Install / use

Requires Node.js 22+, Chromium/Chrome, FFmpeg and FFprobe with libx264/AAC support, and suitable locale fonts installed locally. macOS/Windows/Linux discovery is implemented; set `CHROME_PATH`, `FFMPEG_PATH`, `FFPROBE_PATH` if discovery fails. On Windows use PowerShell `$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'`; on Unix use `export CHROME_PATH=/path/to/chrome`. Run as an ordinary user, with Chromium sandbox enabled. Only in an isolated disposable container where necessary, explicitly set `ZAAKIY_UNSAFE_NO_SANDBOX=1`; this is not a production recommendation. No need to run npm install; `npm test` runs Node's native test runner.

1. Copy the skill folder into your agent's supported skills location, or open it as a workspace in an agent with filesystem and terminal access. For Gemini/Antigravity, tell the agent to use `SKILL.md`. Host-specific automatic discovery depends on the client; no particular integration or plugin registration is asserted.
2. Fill `prompts/brief.template.json` or provide brief in natural language. `prompts/MASTER-PROMPT.md` is the detailed generation instruction. Ask the agent to use the skill and schema and produce `composition.json`. Brief JSON is **not** the renderer input.
3. Run from the package root:

```bash
node cli.mjs doctor
npm test
node cli.mjs init my-video
node cli.mjs validate my-video/composition.json
node cli.mjs preview my-video/composition.json --out my-video/preview.png
node cli.mjs render my-video/composition.json --out my-video/video.mp4
```

`init` copies a complete asset-free example and refuses to overwrite an existing composition. Replace its contents with the generated project JSON. Use `--keep-work` for debugging and `--allow-layout-warnings` only after manually reviewing a deliberate warning. For quick demo, `node cli.mjs render examples/smoke-ml.json --out output/ml.mp4`. Full 4K example is `examples/demo.json` (6 seconds). Outputs: video, `.contact.png`, `.qa.json`. Preview uses sampled frames only. Full rendering uses lossless PNG by default, a bounded worker pool, per-frame time and isolated browser profiles, and cleans temporary files on ordinary failures. All assets are embedded locally via CDP; no network navigation or server required. Very long/high-resolution videos can need substantial temporary disk, CPU and RAM. Use 1–2 workers first, JPEG intermediate only when size/speed warrants, lower resolution for iteration. Hard kill/OS failure may leave temporary files.

## Configuration reference

See `schemas/composition.schema.json` for every field; `examples/demo.json` is a complete composition. `presets/brand.default.json` and `presets/themes.json` are proposed palettes, not official branding. `brand.name`, `theme`, `fonts`, `logo`, `guidelines` and watermark style configurable per video. Watermark text, opacity, physical bottom-left cannot change. `brand.logo` refers to an image asset; global optional logo position is top-left/top-right/bottom-right/none. Use local fonts declared as assets or installed font families and fallback list; no fonts bundled. Typeface weight can be declared for each custom font face. Font availability/glyph coverage must be visually verified. Use appropriate watermark color for chosen theme.

| Object | Purpose |
| --- | --- |
| project | BCP 47 locale, direction, duration, FPS, physical output width/height, DPR scale, worker count, seed, CRF, quality, preset, optional maxSizeMB |
| brand | Complete theme, fonts, logo, brand notes, safe zone, required watermark |
| creative | Optional brief/script metadata for the agent; does not generate speech |
| assets | Relative local paths, asset IDs, type, permission, credit, optional key/crop |
| audio | Voice/music asset IDs, speed, gain, ducking, loudness, AAC bitrate, timed SFX |
| captions | Optional global timed cues; one overlay |
| scenes | Contiguous global times, background, local camera, transition, elements |

Position and size: normalized 0–1000 on each axis. x/y are top-left. Font size and depth/motion distances scale with logical viewport width. `station` is a local world transform, `camera` is relative to its station. Camera keys are interpolated with inherited values. CSS perspective, yaw/pitch/roll, z/zoom and composited transitions give 2.5D motion, not physically based 3D geometry. `scene.start/end` global; element/camera local; audio/caption cues global. Use scene-local element `start/end` and optional enter/exit/motion. `scene.transition` applies at scene start, holds previous scene's last pose during transition. Use `camera` for pan/zoom, not arbitrary cross-world mesh travel. Transition values: cut, crossfade, slide-left/right, zoom, wipe, camera.

Elements: text, code, image, video, logo, shape, line, counter, chart (magnitude bars; negative values distinguished by color, not a signed-axis chart), notification, decorative waveform, seeded particles, progress. Shapes: circle, rect, ring, star, triangle, arrow, capsule, grid. Backgrounds: solid, studio, glow-grid, dark-grid, radial, gradient. Seven easing modes; 23 motion presets: none, fade, spring, depth, slide-left/right/up, flip, scale, blur, wipe, typewriter, stagger, draw, ripple, counter, orbit, pulse, float, wave, dim, cascade, chevron. Some presets are type-specific: typewriter/stagger for text, draw for SVG, counter for numeric counter, cascade for notifications. Loop effects via motion, not entrance. `highlight` works on plain/typewriter text; stagger is word-based. Use `Intl.Segmenter` for grapheme-safe reveal and `Intl.NumberFormat` for counters. `locale` on individual elements overrides number and segmentation locale. `direction:auto` detects common RTL scripts. No automatic translation; author text in the requested language.

Asset paths must stay under the composition directory, including symlink resolution. Copy licensed assets there. Supported preparation: local images, video decoded to PNG at project FPS, optional crop, red/green/white color key, luminance-alpha key, red/green despill. For video use `mediaOffset` and `loop`; non-loop holds final decoded frame. This is frame-indexed, not real-time playback. Some video source frames may be repeated by FPS conversion; review source quality. Audio is mixed with optional dynamic ducking, two-pass loudness targeting and post-encode measurement; no-cue/no-audio cases valid. Audio target may vary for short or unusually quiet clips; QA warns. Synthetic SFX `assets/sfx/` can be copied to project; regenerate with `node tools/synthesize-sfx.mjs`. `node tools/analyze-audio.mjs <audio>` returns energy transient candidates, not beat-grid or speech alignment.

## Export & QA

Default recommended 4K vertical is 2160×3840 physical, logical 1080×1920, DPR 2. PNG frames are lossless intermediate; no guarantee for low-resolution source assets. Output H.264 High, AAC, YUV420P, BT.709, faststart. CRF first; if over size ceiling, bounded two-pass bitrate fallback, then verify actual size or fail. Lower budget trades quality for size. Output duration rounded up to complete frames. FFprobe verifies dimensions, frame count, codec and duration. Layout gate checks essential base bounds and sampled overflow. Contact sheet samples up to 12 frames; manual review remains mandatory. QA verifies watermark geometry and opacity at sampled frames, and post-master audio metrics. No automated content fact-check, semantic collision detection, glyph fallback detector, automatic subtitle transcription, real-time editor, automatic cross-video similarity database or photorealistic 3D lighting. External TTS, speech recognition, forced alignment, image/video generation and Gemini model invocation are host-provided workflow steps, not bundled services. No automatic download or API keys.

## Rights and distribution
The package is a freshly written implementation based on inspected concepts; original third-party media, links, names and code are not carried forward. No license for third-party materials was assumed. The included original synthetic SFX were generated locally. No publishing or official brand authorization performed. The original project software, documentation and bundled synthetic sound effects are released under the [MIT License](LICENSE), Copyright (c) 2026 Sanu Khan. Third-party fonts, logos, music and other user-supplied assets remain subject to their respective licenses. The MIT License does not grant rights to third-party trademarks or assets. The npm package remains private to prevent accidental registry publishing.

## V2 roadmap and watermark
See [performance-first roadmap](docs/V2-ROADMAP.md). The watermark is an offline Anta SVG, physical bottom-left, fixed opacity 0.1, normalized fontSize default 12 (previously 28). Legacy compositions with opacity 0.3 must migrate to 0.1. Existing verification records are historical; rerun tests and renders before release.

## V2 core (in development)
Use `node cli.mjs compile examples/compact.json --out examples/compact.generated.json` then validate and render. Compact briefs expand to canonical schema 1.0. Social-HD is the delegated default; draft and ultra profiles are opt-in. New transitions include vertical slide and iris, with optional before/after placement. After handles advance outgoing ambient/implicit video motion while authored element visibility/camera endpoints are held; before handles hold the incoming first pose while the outgoing scene remains live. No claim of arbitrary full timeline overlap. Stage timings and frame metrics appear in QA; summed worker times are not wall time. Run `npm run benchmark -- examples/smoke-ml.json 3` on identical hardware and inputs. No measured speedup is claimed. The double-rAF compositor barrier remains until a safe replacement is verified. TTS/forced alignment remain host-provided.

### Streaming and cache
For uncapped renders the CLI now streams ordered frames into FFmpeg and retains only sampled QA frames. Set `--disk-frames` to compare against the disk path. Size-budget renders and `--keep-work` retain full frame sequences for two-pass/debugging. Streaming and disk use the same encoding arguments and media verification. Optional `--cache-dir <directory>` or `ZAAKIY_ASSET_CACHE` reuses processed media across runs, keyed by source bytes, filters, usage, resolution, FPS and FFmpeg version. Cache entries are published atomically; choose a trusted directory, manage its disk quota/retention manually. Full automatic eviction is not implemented. Benchmark both paths before release.

### Chromium startup diagnostics
Run `node cli.mjs doctor --browser` to verify a real sandboxed DevTools connection, not just executable discovery. Native Chrome is preferred on Linux over Chromium wrappers. Set `CHROME_PATH` to an executable if needed. Startup defaults to 45 seconds and two attempts; tune `ZAAKIY_CHROME_STARTUP_MS` (1000–180000) and `ZAAKIY_CHROME_STARTUP_ATTEMPTS` (1–3). Each attempt has its own temporary profile, uses a loopback ephemeral debugging port, accepts DevTools readiness from its port file or browser output, and reports exit status plus bounded stderr/stdout on failure. Retries do not disable sandboxing. CI explicitly selects its installed native Google Chrome and exercises the real connection before rendering.

### V2.1 creative quality and consistency
Compact scene layouts are aspect-aware; optional layouts are auto, hero-top, hero-bottom, split and text-focus. New output profiles reel-hd, shorts-hd and landscape-hd complement social-hd; the social-specific profiles apply conservative margins only when using the default brand. Explicit custom elements remain unchanged. The QA report includes separate creativeQuality advisory diagnostics (declared contrast, small/dim text, overlapping text boxes, possible static holds and identical late-scene captured samples), and narration duration measured before capture. These are intentionally not semantic checks or automatic creative certification. Review actual playback, fonts and phrase alignment. No measured performance improvement or full production equivalence is claimed without a controlled render. Existing technical gates and watermark remain unchanged.
