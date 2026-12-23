# Horror story mode

Use this workflow when the user requests a horror story, a suspense reel or a serialized horror episode. The existing composition schema and renderer remain the contract.

## Story thread intake

The user may provide a rough story thread in plain language. Treat it as the primary source. Extract characters, setting, events, relationships, clues and intended ending. Preserve explicit facts and sequence. Develop missing dialogue, atmosphere and transitions creatively. Ask only when a contradiction or missing decision materially changes the story. Do not require a completed script or filled brief.

Unless the user specifies otherwise, plan a 9:16 illustrated folklore episode with original 2D artwork and restrained layered motion. Read `agents/illustrated-folklore.md` for the reference-led workflow. For a reference match, use its approximate 2–3 minute pacing when the story supports it. Honor supplied durations and episode counts. Use the user's language for the script unless specified. For Tamil requests, write natural spoken Tamil and offer English subtitles. Propose voice settings when unspecified and identify unavailable media services. If the thread spans multiple episodes, map its arc and produce the first episode unless a different episode or batch is requested.

Create a project-local series bible with the original thread, established facts, character and location references, unresolved clues, episode summaries and next starting point. On continuation, read the existing bible and update it after planning. Separate user-provided facts from creative additions. Never invent prior episodes or claim media exists.

Produce the episode script, timed shot list, continuity notes, visual asset prompts, sound cues and composition when assets are available. Generate media only with authorized available tools. If unavailable, deliver the script and asset prompts with precise missing inputs. Render and verify when the environment and assets allow.

## Visual approach

Default to painted 2D folklore horror using agents/illustrated-folklore.md. Preserve supplied reel artwork, story facts, character designs, locations and scene order. Match the reference's brushwork, ink contours, warm practical lighting, indigo shadows and textured backgrounds. Cinematic framing and sound remain part of the 2D style.

Use layered artwork and articulated character keys for supported acting. Request matching authorized 2D animation clips for complex actions. Inspect actual motion, hand contact and foot placement. A flat image with a camera zoom cannot perform an action. Use photorealistic or 3D footage only when the user requests that style.

For a full-season single watch, plan one continuous master. Keep complete dialogue and reveals, remove repeated follow/comment cards when appropriate, and honor the runtime limit. Review every boundary and maintain a continuous sound bed. Original flattened reels can be recut and mixed; new character acting needs separate layers or replacement animation.

Define a continuity sheet for character appearance, wardrobe, expressions, location layout, light direction, palette and recurring objects. Reuse references across shots and episodes. Inspect generated assets for changes before rendering.

## Episode structure

For illustrated folklore use the pacing guidance in `agents/illustrated-folklore.md`. The following 60-second structure is another option. For short photorealistic reels use `agents/cinematic-horror.md`.

| Time | Beat | Direction |
| --- | --- | --- |
| 0–3s | Hook | Open on an unsettling image or sound. Give viewers a reason to keep watching. |
| 3–12s | Establish | Show the character and location with one clear spatial relationship. |
| 12–25s | Escalation | Introduce a repeated clue that changes. Let the audience notice it. |
| 25–38s | Close-up | Focus on the face, hand or object. Hold long enough to read the reaction. |
| 38–49s | Reveal | Show the consequence of the clue. Resolve one question. |
| 49–57s | Cliffhanger | Introduce a new threat or contradiction connected to the reveal. |
| 57–60s | Next episode | Cut to black or a brief readable episode card. Preserve the unresolved question. |

Each episode should have a satisfying local reveal and a specific unanswered question. Keep a series bible with established facts, open questions and the next episode's starting point. Avoid repeating the same scare or resolving a cliffhanger without explanation. Keep the hook visible in the first frame. Use close-ups to convey emotion and clues. Avoid rapid flashing and excessive jump scares.

## Shot and sound planning

For each shot record global start/end, story beat, framing, character reference, environment, lighting, camera movement, narration, sound cue and continuity notes. Generate or obtain authorized visual assets before referencing them. Use local relative paths and accurate license declarations.

Build tension with room tone, distant footsteps, a restrained drone or breathing. Place short cues at specific visible events and use a pause or silence before the reveal. Keep speech intelligible. Use audio.cues with global times and gains, and music ducking when narration is present. The engine mixes provided audio and bundled synthetic effects. It does not generate speech or spatial audio automatically.

Use camera keys for restrained pushes, cuts for shocks and short fades for scene changes. Use image or video elements for actual artwork. Prepare fog, shadows and light changes in assets when needed. Existing backgrounds and motion presets alone cannot create a realistic scene. Avoid inventing effect names or schema fields.

## Production checks

1. Validate the composition and inspect the first frame, close-up, reveal, transition and final frame at full size.
2. Review the actual rendered clip for continuity, timing, darkness on a phone, subtitle readability, sound peaks and the pause before the reveal.
3. Verify the final beat leaves a clear question for the next episode. Check that the episode number and title match the series bible.
4. Inspect QA output and report missing assets or unverified audio sync. Use the standard fixed watermark and normal export workflow.

## Character animation

For horror reels with acting, follow [the character animation guide](character-animation.md). Use the built-in articulated SVG rig for reusable poses, custom joint timelines and timed travel. Synchronize sound with character event markers and use mood presets for atmospheric mixing. For shaded 3D acting or precise prop contact, use authorized generated or supplied footage and verify actual motion. The renderer cannot generate 3D meshes. Inspect identity, anatomy, foot contact and continuity.
