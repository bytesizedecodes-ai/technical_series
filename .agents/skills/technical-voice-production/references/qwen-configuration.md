# Qwen voice workflow reference

## Authority
The repository implementation under `tools/qwen-tts/`, its lock/configuration files and `AGENTS.md` are authoritative. This reference must not replace actual command syntax or model settings.

## Current project context
- Local Qwen3-TTS 1.7B workflow using the repository's approved `mlx-audio` / `uv` setup.
- Batch generation is implemented in `tools/qwen-tts/batch.py`.
- Voice reference recording and exact transcript are private under `voice/reference/`.
- Per-cue or per-scene human takes live under `voice/<ep>/`.
- Current approved script speed: `0.86`.

## Rules
- Inspect the current implementation before invoking commands.
- Do not infer undocumented CLI flags.
- Do not install global packages or alter system Python.
- Do not transmit private voice data to remote APIs.
- Keep the voice reference out of version control.
- Report the actual model/configuration used from the run, not assumptions from this document.
