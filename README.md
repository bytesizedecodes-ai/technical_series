# Technical Series — First Three Reusable Skills

This package contains three modular ZCode skills:
1. `technical-episode-planning`
2. `technical-research-and-fact-checking`
3. `technical-instructional-script`

## Installation
Copy the three skill directories into the repository's `.agents/skills/` directory.

Before enabling them, ask ZCode to:
- compare the skills with existing `AGENTS.md`, curriculum instructions and current `technical-video` skill;
- preserve the current repository's exact script JSON schema and commands;
- identify duplicate or conflicting instructions;
- propose a migration before editing existing files.

These skills intentionally do not replace the existing project orchestrator, visual design skill, voice tooling or production pipeline.

## Dynamic duration
Episode duration is determined by topic complexity and the completed narration. The 12-minute mark is not mandatory. The script skill provides planning bands and requires word-count-based estimation using the approved voice pace. It does not change the configured TTS speed.

## Expected outputs
- Planning: `build/<ep>/episode-brief.md`
- Research: `build/<ep>/sources.md`
- Script: `src/episodes/<ep>/script.json` and `build/<ep>/voiceover-script.md`
