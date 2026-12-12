# Synthesizes a batch of cues with Qwen3-TTS: one model load, many cues.
# scripts/build-voice.mjs writes a JSON job file and runs this through uv:
#   uv run --project tools/qwen-tts python batch.py jobs.json
# Each job becomes raw mono float32 at 24 kHz, the exact format the narration
# build caches per cue, so nothing downstream changes.
import json
import os
import sys
from pathlib import Path

# The 8-bit conversion is the smallest that keeps 1.7B quality; bf16 is the fallback.
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"
FALLBACK = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"

RATE = 24_000


def load_model():
    name = os.environ.get("QWEN_TTS_MODEL", MODEL)
    try:
        from mlx_audio.tts.utils import load_model

        return load_model(name)
    except Exception as error:
        print(f"  {name} could not be loaded ({error}); trying {FALLBACK}", file=sys.stderr)
        from mlx_audio.tts.utils import load_model

        return load_model(FALLBACK)


def main():
    spec = json.loads(Path(sys.argv[1]).read_text())
    ref_audio = spec["ref_audio"]
    ref_text = spec["ref_text"]
    jobs = spec["jobs"]
    # How every piece is sampled: Suren's recipe, written into the job file by scripts/build-voice.mjs, so
    # the build and this script cannot disagree about it.
    generation = spec.get("generation")
    if not generation:
        print("The job file has no 'generation' block: run `npm run voice`, which writes it", file=sys.stderr)
        return 2
    if not Path(ref_audio).is_file():
        print(f"Reference recording not found: {ref_audio}", file=sys.stderr)
        return 2

    model = load_model()
    done = 0
    for i, job in enumerate(jobs):
        out = Path(job["out"])
        out.parent.mkdir(parents=True, exist_ok=True)
        results = list(model.generate(text=job["text"], ref_audio=ref_audio, ref_text=ref_text, **generation))
        for result in results:
            if result.audio is None:
                continue
            import numpy as np

            samples = np.asarray(result.audio, dtype=np.float32)
            samples.tofile(out)
            print(f"[{i + 1}/{len(jobs)}] {out.name} {len(samples) / RATE:.1f}s", file=sys.stderr)
            done += 1
            break
        else:
            print(f"[{i + 1}/{len(jobs)}] {job['text'][:40]!r} produced no audio", file=sys.stderr)
    print(f"DONE {done}")
    return 0 if done == len(jobs) else 1


if __name__ == "__main__":
    sys.exit(main())
