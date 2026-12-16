# V2 performance-first roadmap

## Scope and gates
Primary goal: reduce end-to-end wall-clock render time and model tokens, while improving narration and design. Preserve deterministic, schema-validated JSON and multilingual shaping, offline Chromium fallback, sandbox, frame count and audio verification. No external provider or GPU required. Targets are hypotheses, not measured results. Do not merge performance changes without controlled baseline and visual parity.

| ID | Priority | Work | Acceptance |
|---|---|---|---|
| V2-01 | P0 | Instrument CLI: stage wall time (intake/model if available, assets, startup, seek/decode/capture, audio, encode, QA), frame p50/p95, RSS, temp bytes, cache hits, output metadata | Baseline 3 warm and 3 cold runs on fixed machine, versions and inputs; JSON results, no fabricated token counts |
| V2-02 | P0 | Fix outgoing scene freeze; model explicit overlap handles and independent local clocks; correct renderer media frame selection to match runtime; validate transition and element timing | First/last/intermediate boundary tests including clips, no unintended blank frames or jumps |
| V2-03 | P0 | Compile normalized timelines: indexed active scenes/captions, precompute camera segments, cache number formatters, SVG lengths, DOM refs; avoid repeated hiding inactive scenes and identical style writes | Same pixels for legacy supported presets except deliberate fixes; out-of-order seeks deterministic |
| V2-04 | P0 | Combine CDP media/seek calls; avoid unconditional two rAF waits only after verified decode/layout/compositor barrier; test frame synchronization | Faster frame p95 with zero stale/missing/duplicate frames; fallback to legacy readiness |
| V2-05 | P0 | Content-addressed cache of asset preparations keyed by bytes, filters, dimensions, FPS, engine/FFmpeg version; atomic writes, LRU/size limits, shared read-only cache; cache decoded images/frames per worker | Warm rerender avoids unchanged preparation; bounded memory, corrupt cache rebuilt |
| V2-06 | P0 | Ordered bounded streaming to FFmpeg image2pipe; backpressure, error/cancel propagation, contiguous frame chunks, memory-aware worker tuning; retain disk spool for size-budget two-pass and debugging | No frame loss, correct H264/AAC, size-limit fallback works, low RAM host safe |
| V2-07 | P0 | Short default prompt: SKILL quick contract + generated compact capability manifest; load only relevant playbooks, templates and schema slices; canonical preset IDs and compiler defaults; patch only failed paths/scenes | Token accounting when provider exposes usage; same facts/script/brand; no full prompt regeneration for a local fix |
| V2-08 | P0 | Voice-first: spoken-language rewrite, native accent, pronunciation lexicon for code-switch, phrase pauses/emphasis, contextual TTS chunks, authorized host adapter, cache audio by text/voice/settings; align actual audio before scene planning | Human listening rubric, accurate word times or explicit estimated mode; no invented speech/provider output |
| V2-09 | P0 | Clean design presets: editorial, minimal tech, product; stable typography, one focal point, safe captions, consistent easing/direction; 0.2–0.45s default transitions, cut/match/dissolve/slide/mask; avoid unnecessary particles and blur | Contact sheet plus continuous playback; readable Malayalam and English; no clipped text; static Anta watermark |
| V2-10 | P1 | Add versioned property tracks, groups, physical springs, custom curves, shared-element transforms; compile legacy enter/exit/motion into same IR | Deterministic seeking; property/phase compatibility validation, endpoint tests and old examples |
| V2-11 | P1 | Audio RMS/envelope and onset data from actual audio; cue-driven motion and optional word highlights; Canvas only for measured particle/chart hotspots | Align within frame where timing available; no fake waveform labelled actual; reduced DOM |
| V2-12 | P1 | Platform profiles: 540p draft, 1080p/30 social default, 4K optional, 60fps opt-in; adaptive effect budgets and source sizing; no silent resolution or quality downgrades | Preview and final share timeline, aspect and design; validated output |
| V2-13 | P1 | Cross-platform CI and golden frames, edge/transition samples, safe zone/collision checks, long render memory tests, two-pass fallback, font shaping, audio review | Linux/Windows/macOS tests; pinned render environment for pixel comparisons; benchmark report and release notes |
| V2-14 | P2 | Optional Canvas/WebGL shader backend, compositing and effect presets only if benchmark justifies them; GPU capability probe, CPU fallback | No regressions in default profile; explicit resource limits |

## Delivery sequence
1. Baseline and test fixtures; fix transition clock and frame selection.
2. Optimize timeline and capture; profile before/after each patch.
3. Cache and stream; preserve disk fallback and deterministic order.
4. Compact prompt/compiler defaults and voice-first workflow; ship clean presets.
5. Add lightweight motion primitives; only then consider GPU-heavy effects.
6. Run certification and compare identical workloads before release.

## Benchmark matrix
15s text-only, 30s Malayalam/English narration, 60s mixed video with overlap, 5min stress; 1080x1920 at 30fps baseline, 4K and 60fps optional. Same hardware, sources, codec/CRF, resolution, FPS and QA. Report cold/warm median and variation, frames/sec, p95 frame time, RSS, peak disk, output bytes, input/output model tokens when exposed, and time-to-final including assets/audio. Aim for 50–70% wall time and token reductions, 70% temporary disk reduction; no claim until measured. If no token API, report request count and character counts as proxies, not tokens. Quality gates: no unexpected transition freeze, zero missing frames, no glyph breakage, consistent fixed watermark, audio/video alignment within one frame when exact timings exist, voice review and no material visual quality loss. GPU effects and token budget never override QA.

## Prompt strategy
A compact brief supplies topic, audience, locale, goal, brand preset, voice intent, CTA and quality profile once. Compiler resolves shared defaults and expands compact scenes into canonical JSON. The model writes only creative choices (hook, script, shot intent, motion IDs, asset references); deterministic code handles coordinates/templates, default timing, watermark and validation. Read one capability manifest plus only needed language/motion/asset guides. Cache repository version, assets, voice and accepted script; use precise validation errors and bounded JSON patches instead of resending all files. User-approved defaults only; no false claim of Gemini prompt caching or token metrics.

## Voice and motion direction
Malayalam example: "ഒരു website build ചെയ്യുമ്പോൾ, speed മാത്രം പോരാ. User experience കൂടി നന്നായിരിക്കണം. അതാണ് യഥാർത്ഥ മാറ്റം." Keep English technical terms where natural, avoid English filler sentences and literal translation. Use conversational pauses, emotional arc, pronunciation overrides, consistent voice, no excessive speed changes. TTS and forced alignment depend on authorized host support; otherwise accept supplied audio or disclose unavailable. Prefer cuts on speech pauses, short eased transitions on semantic changes, low-motion holds for reading, and no repetitive decorative motion. Use standard 1080p social export by default with 4K explicit; keep watermark fixed as a small static vector at 10% opacity.

## Watermark migration
The fixed opacity changes from 0.3 to 0.1. Existing compositions must update brand.watermark.opacity to 0.1; default normalized fontSize changes 28 to 12 (units relative to canvas width). Anta vector outlines are checked in; no runtime font load or web requests. Existing verification assets are historical V1 evidence and must not be treated as V2 certification.
