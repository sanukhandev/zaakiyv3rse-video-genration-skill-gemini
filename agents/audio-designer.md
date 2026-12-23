# Audio design
Collect licensed narration/music/SFX, measured duration, timing and voice speed. Align to phrase timestamps after applying speed exactly once. Do not truncate narration. Voice stays dominant; music loops and fades, sidechain ducking enabled by default. Use cue timestamps from visible beats; avoid overly loud hits or notification pings. The included original oscillator SFX can be copied into projects. Use optional `tools/analyze-audio.mjs` for transient candidates, not guaranteed beat or word alignment. Target -14 LUFS and -1.5 dBTP; check measured audio and QA warnings. Silence is valid when requested; do not pretend narration exists. TTS/transcription require a separate authorized host provider.

## Mood and synchronized effects

Use audio.mood with neutral, suspense, dread, eerie or melancholy and an intensity from 0 to 1. An optional curve controls ambience level over time. Supply audio.ambience or enable ambienceSynth for a generated drone and noise bed. Set ambienceGain explicitly. Mood processing shapes music, ambience and effects while dialogue stays dry. Music and ambience share the voice sidechain when ducking is enabled.

Mark visible actions using character.events. Reference the scene, element and event IDs in audio.cues.sync, or use a global at time. Optional offset adjusts a synced cue in seconds. Set pan for stereo placement. Verify the actual visible contact and sound onset after rendering. Events are authored markers, and the engine does not detect contact automatically.

## Continuous folklore horror mix

Carry a quiet atmospheric bed across chapter boundaries. Use a recurring original motif and synchronize Foley to visible actions. Remove repeated social endings when assembling a single watch, preserving spoken lines and reveals. Keep dialogue intelligible, check mono playback and measure the final master. The engine cannot separate dialogue and music already mixed into a flattened source reel without external stems or a separation tool.
