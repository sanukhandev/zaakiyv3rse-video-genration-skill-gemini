# Horror story mode

Use this workflow when the user requests a horror story, a suspense reel or a serialized horror episode. The existing composition schema and renderer remain the contract.

## Visual approach

Default to cinematic 2D illustrations with layered 2.5D movement for short Instagram episodes. Prepare a consistent character reference and separate foreground, character and background assets when available. Use restrained camera movement, depth and lighting through prepared assets. A single still with a controlled push can carry a close-up.

Choose rendered 3D character footage when the story requires sustained physical acting, camera orbits or complex interactions and an authorized external provider or supplied footage is available. The compositor cannot generate 3D character animation or relight footage. Avoid claiming that a flat image is a 3D model.

Define a continuity sheet for character appearance, wardrobe, expressions, location layout, light direction, palette and recurring objects. Reuse references across shots and episodes. Inspect generated assets for changes before rendering.

## Episode structure

For a 60-second vertical reel, use the following starting rhythm and adjust to the script.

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
