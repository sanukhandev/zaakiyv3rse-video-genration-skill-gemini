# Character animation and sound

Use the reference for general motion quality, framing, timing and sound design. Create original characters and stories. No particular reference object, costume or plot is required.

## Generate character motion

The renderer generates a shaded, articulated 2D SVG character from a palette and a timeline. Use the character element in the composition schema. Choose adult or elder, facing, hair style and a consistent seed. Key times are seconds relative to the element start. Pose keys interpolate joint angles. Optional x/y offsets use scene coordinates from 0 to 1000 and inherit their previous values. Keep moving bounds visible.

Available poses are rest, walk, listen, look-left, look-right, raise-hand, point, speak, recoil, crouch and custom. For original actions use custom with joint overrides. Head, body and limb rotations are degrees, yaw is -1 to 1, gait and talk are 0 to 1, and drop is a rig-unit vertical offset. The custom pose starts from rest. Each key is independent, so specify all desired overrides at that key. Walk adds a procedural gait, speak adds approximate mouth motion, and blinking is deterministic. Speech motion is not phoneme-aligned. Set an optional expression on each key using neutral, fear, surprise, anger or sadness. Facial changes interpolate with the pose. Use multiple custom keys for anticipation, action and recovery. Review intersections and foot sliding.

For complex 3D acting, realistic hands, prop contact or cloth simulation, use authorized generated or supplied clips when the host supports them. The built-in rig cannot synthesize arbitrary 3D footage. Specify the character reference, starting pose, visible action, ending pose, camera and lighting in each generation prompt. Inspect actual clips for identity drift and continuity. Report missing generation capabilities.

## Synchronize sound

Add named events to a character with element-local times. Each audio cue can specify either a global at time or a sync reference containing scene, element and event IDs. Optional offset shifts a synced cue in seconds. Set pan from -1 to 1 and gain for the sound's position and level. Mark the visible contact or gesture time explicitly. Moving the marker moves the sound. Mark footsteps, cloth, contact, breath and other actions as appropriate. The system does not detect contacts automatically.

## Mix atmosphere

Set audio.mood to a preset and intensity from 0 to 1. Presets are neutral, suspense, dread, eerie and melancholy. Presets shape the tone of music, ambience and effects, with short room reflections on ambience and effects. Dialogue stays dry. An optional intensity curve changes ambience gain over time and samples the effect intensity at each cue. Supply licensed ambience through audio.ambience or enable ambienceSynth for a deterministic procedural drone and noise bed. Set ambienceGain to control the level. The synth requires a non-neutral mood. Music and ambience share voice ducking when enabled. Review peaks, dialogue clarity and actual audio timing after export.

See examples/character-motion.json for a reusable motion and synchronized sound example. Run node cli.mjs validate examples/character-motion.json and render using the standard CLI. The example uses an original synthetic effect.

## Painted folklore continuity

Match the supplied original 2D artwork and maintain its linework, palette and proportions. Use the SVG rig only where its appearance fits. Complex acting needs matching layered artwork or authorized 2D animation clips. Inspect anticipation, action, recovery and contact in playback. Preserve the original reel's style when editing flattened video.
