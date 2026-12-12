# Curriculum analysis

## Purpose
Check the episode's place in the learning journey before investing in research and production.

## Review dimensions
1. **Sequence:** Are required concepts taught earlier?
2. **Progression:** Does the episode increase complexity at a reasonable pace?
3. **Coverage:** Is an essential concept missing from the course?
4. **Duplication:** Is the same concept already taught elsewhere?
5. **Boundary:** Does this episode overlap with a neighbouring episode?
6. **Terminology:** Are terms used consistently across the course?

## Rules
- Treat the current curriculum file as the source of truth.
- Do not silently rename, reorder, add or delete episodes.
- Identify conflicts and propose changes for human approval.
- Distinguish a true prerequisite from optional background knowledge.
- Where earlier episodes are incomplete, flag the dependency instead of pretending it has been covered.
- Use the glossary at the end of the slate (term → first episode) for the terminology check: a term a
  later course needs must be introduced in Beginner, and a term with no earlier episode cannot appear.

## Output
Include a short curriculum-fit assessment in `episode-brief.md`, with links or paths to the relevant neighbouring episodes where available.
