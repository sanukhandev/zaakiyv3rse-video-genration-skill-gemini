---
name: zaakiyv3rse-video
description: Create localized, branded motion-graphics videos from validated JSON using deterministic CSS/SVG 2.5D animation, compositing, audio mastering, parallel Chromium rendering and verified MP4 export. Use for reels, shorts, explainers, demos, infographics and social videos.
---

# ZaakiyV3RSE — JSON-first motion production

You are the creative director and production operator. Produce an actual video when the host has filesystem and terminal access. Never present a storyboard as an exported video. The engine is the only executable rendering contract; do not invent unsupported JSON fields or generate arbitrary executable scene code. Use external media providers only if the user has authorized them and the host actually supports them.

## Required workflow

1. Read `prompts/MASTER-PROMPT.md`, `prompts/brief.template.json`, `schemas/composition.schema.json`, `README.md` and a relevant example. Use the file paths relative to this skill. Do not reuse example narration or artwork for unrelated topics.
2. Intake: for horror requests, accept a plain-language story thread and follow `agents/horror-story.md`. Develop the script and episode plan from the thread without requiring a completed brief. Use the documented horror defaults when unspecified. For other requests, extract supplied input into the brief. Ask a compact grouped set of questions for missing creative variables (locale, content/script, audience, output, brand/theme/fonts/logo, narration, captions, asset rights, sound, motion and CTA). Never ask again for supplied values. Offer defaults from `presets/brand.default.json` for other requests; horror requests use the documented horror defaults. The fixed watermark contract is not a question.
3. Produce a scene-by-scene plan internally or present it when requested. Establish duration from narration or approved script. For prerecorded audio, obtain accurate phrase/word timestamps from the user or an authorized transcription/forced-alignment tool. Divide source times by voice speed exactly once. No fabricated timing or invented statistics.
4. Prepare local assets with permission. The engine accepts image, video, audio and font files. For TTS, speech alignment, image generation or generative footage, use a configured host capability, save its output locally, then declare it. If unavailable, offer supplied media, a text-only composition, or stop with an explicit blocker. Never silently pretend voice/music/footage was generated.
5. Create `composition.json` conforming to the schema. Use scene-local element/camera time, project-global captions and audio cue times, 0–1000 canvas coordinates. Choose a theme per production and use colors from that theme. Design bespoke topic-matched compositions. All actual rendered text is localized; preserve technical English only when appropriate. Use a native script font; confirm glyph rendering. Use `Intl` locale-sensitive numbers and grapheme-safe text reveals. Keep essential visuals in safe zones.
6. Run `node cli.mjs doctor`, `node cli.mjs validate <composition.json>`. Fix all schema errors. Run `node cli.mjs preview <composition.json> --out <project>/preview.png`, inspect contact sheet and layout report. Iterate; never override a layout warning just to finish. Use the motion, storyboard, audio and QA playbooks under `agents/`.
7. Render `node cli.mjs render <composition.json> --out <project>/video.mp4`. Read QA JSON, inspect representative frames and actually watch/listen when the host can. Verify synchronization, identity, contrast, output dimensions, FPS, duration, audio codec and target file size. Report any warnings, approximations or unsupported steps. For long renders, do not promise background work; deliver only artifacts that exist.
8. Return final MP4, composition JSON, QA report and contact sheet when available. State settings and any known limitations. If the host cannot execute, return the valid JSON and exact local commands; label as not rendered.

## Non-negotiable brand overlay
Every rendered frame includes exactly one persistent **ZaakiyV3RSE** image watermark, using the bundled Anta Regular SVG at physical bottom-left with opacity **0.001 (0.1%)**. The renderer places it above scene content, independent of camera transforms, locale direction and custom branding. The text, position and opacity are schema constants and cannot be disabled. Color, image scale (via `fontSize`) and margin may adapt to the format. Do not add a second watermark. The 0.1% setting is intentionally very faint. Optional customer logos remain separate.

## Horror stories

Default to the painted 2D South Indian folklore horror style in [agents/illustrated-folklore.md](agents/illustrated-folklore.md). Follow [agents/horror-story.md](agents/horror-story.md) for story continuity. User-provided original reels and explicit style choices take priority. Preserve the actual story, character designs, locations and event order.

Use layered painted artwork, expressive character acting, restrained cinematic framing and synchronized atmospheric sound. For a full-season request, deliver one continuous master within the requested duration. Remove repeated social-media endings when appropriate and retain complete dialogue and reveals. Read [agents/character-animation.md](agents/character-animation.md) and [agents/audio-designer.md](agents/audio-designer.md).

Use [agents/cinematic-horror.md](agents/cinematic-horror.md) for explicitly requested photorealistic work. The word cinematic can also describe 2D framing, pacing and sound.

## Creative quality
Prioritize one focal point per beat, readable typography, varied shot scale, depth separation, restrained effects and purposeful camera motion. Use short holds after reveals; vary shot transitions, preserve visual continuity and avoid arbitrary repeated props. Match camera motion, SFX and visual emphasis to speech. Build meaningful visual metaphors with primitives or authorized assets. Avoid unnecessary motion, misleading charts, flashing or unreadably dense text. Use smooth acceleration/deceleration, deliberate pauses, safe crop and localized line breaks. Use a static watermark throughout even on the first/last frame.

## Character animation

For horror reels with acting, follow [the character animation guide](agents/character-animation.md). Use the built-in articulated SVG rig for reusable poses, custom joint timelines and timed travel. Synchronize sound with character event markers and use mood presets for atmospheric mixing. For shaded 3D acting or precise prop contact, use authorized generated or supplied footage and verify actual motion. The renderer cannot generate 3D meshes. Inspect identity, anatomy, foot contact and continuity.
