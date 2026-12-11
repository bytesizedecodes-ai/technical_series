# Qwen3-TTS voice (Kokoro removed) + hooked course plan — and finishing the viewer

## Context
Your corrections applied: **Kokoro is removed entirely** (Qwen3-TTS with your cloned voice becomes the only TTS), **no sub-agents** (the current ZCode session + SKILL.md workflow does all the work), and the **course gets the hook method** — every episode ends by pulling viewers into the next one, so the series plays as a continuation, not isolated info. Where ChatGPT's topic list is genuinely good, the curriculum absorbs it.

Adopted from the ChatGPT advice (verified): [Qwen3-TTS-12Hz-1.7B-Base](https://huggingface.co/mlx-community) is open-weight and runs offline on Apple Silicon via [mlx-audio](https://github.com/Blaizzy/mlx-audio/blob/main/mlx_audio/tts/models/qwen3_tts/README.md) — zero-shot cloning from a reference clip + exact transcript (`ref_audio` + `ref_text`, no speaker name). Not adopted: the slides/Canva/DaVinci toolchain (we render Remotion videos), a separate tracking repo, publishing-cadence decisions, and their unverified December 2026 alert items.

## 1. Finish the in-flight viewer work (half done)
- Fix the 4 failing catalog tests; rewrite `test/http.test.ts` for the read-only API; `npm test` + both typechecks green.
- Export ep03's four pitches from `patchbay/data/patchbay.db` (read-only) → `docs/pitches/ep03-cryptography.json`.
- patchbay README/DEVELOPING/ROADMAP, curriculum role names, Makefile fix, `.gitignore` narrowing.

## 2. Remove Kokoro, wire in Qwen3-TTS
- **Delete** `kokoro-js` and `@huggingface/transformers` from package.json (transformers existed only for the Kokoro model cache), delete the phoneme check, and strip every Kokoro path from `scripts/build-voice.mjs`. Old `build/model-cache`/`chunks` on disk just become unused; nothing regenerates them.
- **`tools/qwen-tts/`** (new): `pyproject.toml` pinning mlx-audio + uv `.venv` (gitignored) + `batch.py` that loads the model **once** and synthesizes a list of cues. Model: `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit` (fall back to bf16); weights land in `~/.cache/huggingface`, outside the repo. Needs `brew install uv` — the only global install.
- **`build-voice.mjs` keeps its good bones**: per-cue chunks (now always Qwen, cache key simplified), JS mixing, timeline.json from real durations, `.srt`, `voiceover-script.md`, loudnorm. Your per-cue human recordings in `voice/<ep>/` still win in the merge. `speed` applies via ffmpeg atempo only when explicitly ≠ 1 — your cloned voice speaks at its natural pace by default.
- **Reference**: you record ~45–60 s natural speech; I convert to `voice/reference/suren-reference.wav` (24 kHz mono) + exact transcript. `voice/` is gitignored — recordings stay private. Missing reference → clear error, never a silent fallback.
- **Plumbing test before you record**: macOS's built-in `say` command generates a placeholder reference clip locally; 1–2 test cues prove env + model + generation + caching + timeline; artifacts deleted after.
- **Patchbay touch**: the episode page labels narration as "Suren · Qwen3-TTS clone".

## 3. Course: hook method + the good ChatGPT topics
- Revise `docs/curriculum/cryptography.md`: keep your accepted structure and simple Level-1 style, merge in the strong ChatGPT topics (encryption vs hashing vs encoding; signatures/certificates & PKI; HTTPS/TLS; Diffie–Hellman; Shor's algorithm; Harvest-now-decrypt-later; TLS 1.2 vs 1.3; ML-KEM/ML-DSA/SLH-DSA; hybrid key exchange; crypto inventory & migration). You review the diff — the curriculum is yours to accept.
- **Hook method written into the format**: the existing Hook column of each row becomes a **continuation hook** — every episode closes by teasing the next one, and the next opens with a callback, so viewers binge onward. SKILL.md gets the rule: script must end with a next-episode hook cue; curriculum rows chain.
- `docs/curriculum/README.md`: role names → the ZCode passes (already owed).

## 4. SKILL.md + AGENTS.md (no sub-agents)
- **SKILL.md**: receives the per-pass instructions from the deleted `prompts.ts` (research → build → review checklists) + voice engine conventions + the evidence-classification rules (demonstrated attack vs theoretical weakness vs research finding vs policy advice; never "RSA is broken" without evidence) + the script blueprint (hook → context → core → breakdown → impact → mitigation → takeaways) + the **next-episode hook rule** + source priority (NIST, NSA, CISA, NCSC, IETF, vendor blogs).
- **AGENTS.md**: Hermes section → one ZCode workflow (three passes, your approvals in chat, never edit `patchbay/` during an episode); commands table updated; guardrails allow the uv/MLX toolchain under `tools/qwen-tts`; voice policy: narration is your cloned voice generated locally, reports say so honestly.

## 5. Your part in the middle
1. Record the ~1-minute reference when I reach that step (I'll give you the script to read).
2. After ep03's draft narration is generated in your cloned voice, **you listen and judge** — I never accept that for you.

## Verification
- `cd patchbay && npm test`, `npm run typecheck`, root typecheck.
- Plumbing test: ffprobe on generated cues (24 kHz mono, sane durations); timeline numbers match chunk durations.
- ep03: `npm run voice -- ep03` → narration + timeline + `.srt` appear in the viewer; you listen.
- Fresh screenshots of any Patchbay views that changed.

## Order
Viewer tests → pitches export → viewer docs → uv env + model download → Kokoro removal + Qwen engine → plumbing test → curriculum revision + SKILL/AGENTS docs → your reference + ep03 narration → memory notes → final checks. Nothing committed until you say so.