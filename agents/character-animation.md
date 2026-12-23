# Character animation for horror reels

Use the reference for its visual language and timing. The supplied example shows a stylized, shaded folklore figure in a night village, with a drum, walking, a pause at a window, gestures and close-up reactions. Create original designs and dialogue. Record reference observations and any creative additions in the series bible.

## Choose the production method

- Use the built-in SVG cutout rig for reproducible walking cycles, listening, pointing, head turns, raised hands, speech motion, recoil and crouching. It renders shaded 2D artwork with articulated joints. Its default character is a stylized human, and it cannot reproduce a specific 3D character or perform arbitrary actions.
- For sustained 3D acting, realistic cloth, hand-object contact, complex turns or a close match to the reference's shaded 3D look, request authorized generated or supplied video clips. The host must actually provide a suitable generation capability. If unavailable, deliver shot prompts and identify the missing clips. The renderer composites footage and cannot generate 3D meshes or relight clips.
- Combine methods only when the visual styles match. Avoid switching a character's identity or rendering style between shots.

## Built-in rig

Add a `character` element with a `character` object. Set `variant` to `adult` or `elder`, `facing` to `left` or `right`, and optionally `prop` to `drum`. Set palette colors for skin, hair, cloth, accent and trim. Use the same palette and seed across shots. The rig has a fixed facing direction per element.

```json
{
  "id": "drummer",
  "type": "character",
  "x": 90, "y": 230, "width": 550, "height": 650,
  "character": {
    "variant": "elder",
    "facing": "right",
    "prop": "drum",
    "seed": 2,
    "palette": {
      "skin": "#b87b50", "hair": "#d5cfbf", "cloth": "#293649",
      "accent": "#aa4736", "trim": "#d7aa50"
    },
    "keys": [
      {"at": 0, "pose": "walk", "x": 0},
      {"at": 1.5, "pose": "walk", "x": 180},
      {"at": 2, "pose": "rest"},
      {"at": 2.7, "pose": "listen"},
      {"at": 3.5, "pose": "recoil"}
    ]
  }
}
```

Keys use seconds relative to the element's start. They must be strictly increasing and within the element lifetime. Optional x/y offsets are in scene coordinates on the 0–1000 axes and inherit their last value. The renderer eases between offsets and poses. Keep the moving bounds in frame, or mark an intentionally cropped element decorative and review it visually. The `walk` pose cycles limbs while active. Use `speak` for approximate mouth motion, which is not phoneme-aligned. Blinks are deterministic. Pose names are rest, walk, listen, look-left, look-right, raise-hand, point, strike-drum, speak, recoil and crouch. Head turns and prop contact are stylized approximations. Check each shot for intersections. Use a separate shot or supplied footage for precise contact.

Run `node cli.mjs validate examples/folklore-character.json` and `node cli.mjs render examples/folklore-character.json --out output/folklore-character.mp4`. The example contains original village artwork and a six-second acting sequence.

## Shot planning and generation

For each shot record character reference, location and light direction, framing, duration, start pose, one visible action, end pose, prop contact, camera movement, sound cue and continuity to the next shot. Establish the village in a wide shot, cut to a gesture or object, then use a close-up for the reaction. Leave a readable pause before the reveal. Use natural Tamil dialogue and timed subtitles when requested.

When a host can generate footage, request short shots with the same authorized character and location references. Specify full-body or close-up framing, movement over time, consistent costume, camera and light. Ask for stable anatomy and consistent hands and props. Inspect the first, middle and last frames and play the clip. Reject identity drift, sliding feet, floating props or a reveal that never occurs. Regenerate the failed shot only. Add captions separately and align them to the actual recording.

For a drum scene, show the hand approach, visible contact and release, then align the drum sound to contact. The built-in drum pose is an approximation. Use externally animated footage when the contact needs to be exact.
