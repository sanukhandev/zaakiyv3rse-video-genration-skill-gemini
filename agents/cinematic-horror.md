# Cinematic horror production

Use with `agents/horror-story.md` when the user explicitly requests photorealistic serialized horror reels. The default style is painted 2D folklore in `agents/illustrated-folklore.md`. Cinematic sound and framing also apply to 2D animation. This is creative direction for the host agent. The compositor accepts local assets and validated JSON. It cannot generate realistic footage or perform facial acting itself.

## Creative defaults

When the user delegates direction, plan one 25–30 second 9:16 story episode, plus up to 5 seconds for a spoken follow/comment ending if requested. Use photorealistic cinematic footage, natural acting, a restrained palette and original story-specific compositions. Use this photorealistic direction only when requested. Record defaults and preserve any supplied script, timing, language and visual style.

Use references as inspiration for pacing, framing and sound when accessible. Record which reels and timestamps were actually reviewed. If inaccessible, say so and request uploaded examples for a closer comparison while continuing with the user's story. Do not claim to have watched unavailable content or copy a creator's distinctive footage, dialogue or identity.

## Story rhythm

For a 28-second story, start with this adaptable timeline.

| Time | Purpose | Direction |
| --- | --- | --- |
| 0–3s | Hook | Show a specific unsettling detail in the first frame. Start sound immediately when motivated. |
| 3–8s | Establish | Frame the character and the space so the viewer understands where the threat could be. |
| 8–14s | Escalate | Introduce a clue through an insert or reaction. Let the audience connect it. |
| 14–20s | Close in | Use a close-up and a motivated action. Leave a short pause. |
| 20–25s | Reveal | Show one believable impossible event through visible physical evidence. |
| 25–28s | Cliffhanger | End on a new question or consequence. Cut at the emotional peak. |

Use the user's actual episode duration and events. Deliver a small payoff each episode. Reserve a separate 4–5 seconds for an optional spoken CTA, with an original line such as “Did you feel it? Comment below and follow for Part Two.” Keep it quiet and in character. Use a clear next-episode title. Avoid long title sequences before the hook.

## Cinematography

Plan camera position, framing, lens look, depth of field, focus target, motion and the exact visible action for every shot. Use wide or over-the-shoulder frames to establish geography, inserts for clues and close-ups for reactions. Lens values are visual references for generation. Use slow motivated pushes, locked frames and hard cuts at changes in understanding. A generated clip must show the action over time. A zoom on a still cannot demonstrate fabric rising, an eye opening or a hand moving.

Light from sources that exist in the scene. Combine warm practical light with restrained cool ambient fill when appropriate. Preserve shadow detail on a phone screen. Specify light direction and exposure continuity. Keep surfaces and skin natural. Avoid random flicker, intense flashes and oversaturated red as a default.

## Asset preparation

Create a reference sheet for the protagonist, wardrobe, room geometry, props, entity and lighting. Use the same authorized reference images for each generation when the provider supports them. Record reference IDs or filenames in the series bible. Generate a clean plate or separate prop insert when needed. Keep silhouettes consistent and partially obscured.

For each shot produce a standalone generation prompt with these fields.

- Shot ID and duration
- Reference images and fixed character/location details
- Starting pose and composition
- One visible action with its start and end state
- Camera position, lens look, focus and movement
- Motivated lighting, palette and exposure
- Ending pose and continuity to the next shot
- Negative instructions for identity drift, extra limbs, morphing, text artifacts and unintended marks

Prefer short clips with one action each. Inspect beginning, middle and end frames and play the clip where possible. Regenerate only failed shots. If only stills are available, label 2.5D movement honestly and flag actions that need footage. Use authorized clean source assets and supported exports. The fixed built-in watermark remains at bottom-left at 0.001 opacity.

## Sound and dialogue

Give each line a speaker, delivery, language and timing. Reuse the same voice reference for recurring speakers when authorized and supported. Make the voice intimate and natural. Use room tone, specific Foley and one recurring sound motif. Place the reveal sound on the visible event. Drop the drone before the payoff when useful. Keep dialogue intelligible on mono phone speakers. Mix timed cues using the supported audio fields. Pre-mix spatial effects externally when needed. Measure final loudness and true peak, with approximately -14 LUFS and -1.5 dBTP as starting targets. Check for clipping and excessive sudden peaks.

Use speech-aligned subtitles in the requested language. Reserve safe space away from faces and platform controls. Use high contrast, short lines and readable size. Compose phone screens, clock digits and titles as separate controlled overlays when generation produces unreliable text.

## Review and repair

Check the actual rendered clip, where tools allow, for the first-frame hook, consistent face and wardrobe, coherent room geography, visible physical action, lighting continuity, subtitle timing, the reveal and the final CTA. Examine key frames at full size and on a phone-sized preview. Check audio by listening when supported and report when only measurements were possible. Use measured metadata and QA reports for technical claims.

A reveal fails when its key event is invisible or ambiguous in the finished footage. Specify a replacement shot with a measurable visible change, such as a blanket rising behind a stationary head and settling. Repair continuity at the edit boundaries. If generation fails or is unavailable, return the precise shot prompt and identify the missing asset. Do not mark the episode complete based on a storyboard alone.

Keep the source episode intact and output revisions separately. Save the script, shot list, asset prompts, series bible and composition. Render and inspect the MP4, contact sheet and QA report when the host can execute. No automated score replaces visual review.

## Character animation

For horror reels with acting, follow [the character animation guide](character-animation.md). Use the built-in articulated SVG rig for reusable poses, custom joint timelines and timed travel. Synchronize sound with character event markers and use mood presets for atmospheric mixing. For shaded 3D acting or precise prop contact, use authorized generated or supplied footage and verify actual motion. The renderer cannot generate 3D meshes. Inspect identity, anatomy, foot contact and continuity.
