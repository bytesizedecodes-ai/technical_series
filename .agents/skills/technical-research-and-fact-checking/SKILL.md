---
name: technical-research-and-fact-checking
description: Research and verify technical claims for educational episodes using authoritative primary sources, version-aware evidence, traceable citations and explicit uncertainty. Use after episode planning and before instructional scripting.
when_to_use: Use in Pass 1, after the brief exists, to write build/<ep>/sources.md — the evidence base the script, the closing sources screen and the YouTube description are built from — and to audit the claims of an existing script. It hands sources.md to technical-instructional-script and approves nothing.
---

# Technical Research and Fact-Checking

## Objective
Produce a traceable evidence base for a technical episode. Every material technical claim used in the eventual script must be supported, correctly scoped and current for the stated version or context.

**This series' research rules are fixed and come from its first episodes.** The source order, the four kinds of
claim, the shape of `sources.md` and the honesty notes below are the proven ones; they lived in the
`technical-video` skill until 2026-12-12, and the `sources.md` shape is the one `build/ep05/sources.md` was
written in. The general workflow on this page adds to them. Search is **free and keyless only** (`AGENTS.md`: no
paid search or reader tools — free keyless web search and fetch, or `curl`), and a page that cannot be opened
is a claim not made.

**Start from the approved source library, by learner level** (`docs/curriculum/source-library.md`,
adopted 2026-12-13, extending the 2026-12-12 list): Beginner-friendly material first for introductory
episodes (Khan Academy, CrypTool Online, Computerphile, Cloudflare Learning Centre); visual and
interactive explanations preferred; university materials as supplements; papers only for advanced
episodes (Levels 4–6, and only after the fundamentals). The library finds the *explanation*; the
standards below still *verify* it. Never copy another educator's script, diagrams or presentation,
and check licensing before reproducing anything.

## Activation
Use after an episode brief exists and before final narration is written. It may also be used independently to audit an existing technical explanation.

## Required inputs
- `build/<ep>/episode-brief.md`;
- applicable curriculum and project instructions;
- any existing script or claims that need auditing.

If no episode brief exists, ask for one or invoke `technical-episode-planning` first. Do not guess the intended scope.

## Source hierarchy
**This series' order, kept because it is the proven one:** NIST/CSRC and IETF RFCs first, then NSA/CISA/NCSC
advisories, then vendor security blogs (Google, Cloudflare, Microsoft) and official project documentation,
then peer-reviewed papers. **If a claim survives only on a secondary source, say so in `sources.md`** — and a
core protocol, cryptographic or security claim is never left on one: it stays *unresolved* in the ledger.

The general hierarchy is the reusable one; where the two differ, the series' order above wins (advisories rank
with the standards, papers come last). Prefer, in order:
1. Standards and specifications: RFCs, NIST publications, ISO/IEC material where accessible, protocol specifications and formal standards.
2. Official project/vendor documentation and official release notes.
3. Peer-reviewed papers, conference proceedings and books from recognised technical publishers.
4. Reputable security advisories, vulnerability databases and incident reports.
5. High-quality secondary explainers for context only.

Blogs, forums, videos and social posts may identify leads or practical experiences, but must not be the sole support for a core protocol, cryptographic or security claim.

Use the source hierarchy reference ([references/source-hierarchy.md](references/source-hierarchy.md)) for detailed handling.

## Workflow

### 1. Convert the brief into claim questions
Break each essential research question into atomic claims that can be checked independently.
Identify claims that need:
- formal specification evidence;
- implementation/version evidence;
- empirical evidence;
- historical context;
- security caveats.

### 2. Search for primary evidence
For each important claim:
- locate the original specification or official documentation;
- record exact title, issuing body, version/date and stable URL;
- identify relevant section, clause, page or paragraph;
- confirm that the source actually supports the claim;
- check whether the source is current, superseded or informational.

Do not cite a search-result snippet as evidence when the underlying source can be opened.

### 3. Verify technical detail
Check relevant items such as:
- algorithm names, modes, parameters and key sizes;
- protocol messages and ordering;
- mathematical definitions and assumptions;
- version differences and deprecations;
- default settings versus configurable settings;
- threat model and security properties;
- implementation-specific behaviour;
- limitations, exceptions and known failure modes.

Never generalise one vendor's implementation behaviour into a universal protocol rule.

### 4. Classify evidence and confidence
Use the evidence labels in `references/evidence-classification.md`.
For every material claim, state whether it is:
- directly specified;
- officially documented;
- empirically observed;
- a reasoned interpretation;
- a simplified teaching model;
- unresolved or disputed.

Do not turn inference into fact. Clearly mark simplifications that omit protocol or implementation details.

**And its kind, which the series has required from its first episode.** Every claim is one of four — a
demonstrated attack, a theoretical weakness, a research finding, or a policy recommendation — and is stated
honestly as that kind. Never say a scheme is broken without a demonstrated attack; never present a research
result as exploitation; separate an incident's date from its advisory's date.

**And the status of every algorithm that appears:** a final FIPS, a draft, or selected but not yet
standardized (FN-DSA and HQC as of 2026). Never present an in-development scheme as finished.

### 5. Cross-check high-risk claims
For claims about security guarantees, attacks, cryptographic strength, protocol behaviour or vulnerability impact:
- seek an authoritative primary source;
- use an independent corroborating source where practical;
- check dates and versions;
- state assumptions and limitations.

If sources conflict, preserve the disagreement and explain the likely reason. Do not silently choose the more convenient statement.

### 6. Create teaching-safe examples
Examples must be:
- technically valid;
- clearly labelled as illustrative, simplified or production-like;
- safe to demonstrate;
- reproducible where practical;
- consistent with the episode's learner level.

Never invent command output, benchmark results, packet traces, attack results or quotations. If an example is hypothetical, label it as such.

**Recorded artifacts — the commands actually run.** Where the episode will show a command, an output, a
header or a dump, run it and keep the record, as ep05 did (`build/ep05/artifacts/lab/`: the script, the
transcript and the two logs): the exact command, its output verbatim, the tool versions and the date. Say
plainly what was *not* demonstrated (ep05: the bank transfer is not demonstrated; only the login and the
bucket are). The scenes copy from these files and never retype them (`technical-remotion-scene-builder`),
and every beat needs a real subject — no beat is "a diagram" without one.

**Run a lab whose point is a difference more than once.** When the episode says that two runs of the same
command give different files (Episode 1: one sentence, one secret phrase, locked three times), the record
holds every run, and the claim is read off the runs — which bytes stayed and which changed — never off the
manual's description of what should happen. The scenes then copy the runs that were actually recorded.

### 7. Record unresolved issues
List claims that could not be verified, missing source access, version uncertainty and questions requiring expert or human review.

Keep a **Caveats, honesty notes, and unverified items** section: what the episode does not claim and why; what
was cut from the script because no source supports it; the pages that could not be opened, so their claims are
not made. Mark the episode's length in this file as an estimate and replace it with the measured figure after
the first build (Episode 0: the estimate said about 13 minutes for a film of 11:44).

### 8. Handoff
Provide a concise research summary and claim ledger for `technical-instructional-script`. The script skill must preserve qualifications and not strengthen claims beyond the evidence.

## Output contract
Create `build/<ep>/sources.md`. In this repository its shape is fixed — it is the one `build/ep05/sources.md`
was written in — with the claim ledger's columns added to its claims table:

1. **Line 1** `# <ep> — <title>`; **line 3** the course reference in the slate's notation, for example
   ``Course 1 · Module A · Episode 0 (`C1 · 0`)``, with the slug and the hook type. (When `meta.json` is
   missing, this is the reference Patchbay places the episode by.)
2. **Scope and term check** — the terms the episode introduces, names without teaching, never speaks and
   glosses at first use (from the brief), with the verified terminology and definitions.
3. **Artifacts — commands actually run** — the record of step 6, each example with its status (real,
   reproducible, simplified or hypothetical).
4. **Claims → sources** — one section per beat where that reads better, one row per claim:

   | # | Claim in script | Primary source (URL + publication date) and exact section | Verbatim / value | Class | Scope / version | Caveat | Status |
   | --- | --- | --- | --- | --- | --- | --- | --- |

   The *verbatim / value* column is what the source supports: it must actually support the claim. *Class*
   carries the claim's kind and its evidence label; *Status* is verified, qualified or unresolved.
5. **Primary sources** — a numbered list: title, organisation or author, version or date, URL, the sections
   used, and the date each was read.
6. **Caveats, honesty notes, and unverified items** — step 7's record, the version and implementation
   caveats, disagreements, and the length marked as an estimate.
7. A short **research summary for the scriptwriter**: what must be qualified and what must not be said.

The closing `PRIMARY SOURCES & SPECIFICATIONS` screen is built from the Primary sources list, and the YouTube
description repeats it. In another repository follow its established convention and report the deviation
instead of creating a competing one.

## Quality checklist
- [ ] Every material claim has traceable evidence or is explicitly marked unresolved.
- [ ] Primary sources are used for core technical facts.
- [ ] Versions and dates are recorded where relevant.
- [ ] Source sections actually support the associated claim.
- [ ] Security guarantees are not overstated.
- [ ] Protocol and implementation behaviour are distinguished.
- [ ] Simplifications are labelled.
- [ ] Examples are not fabricated or presented as real evidence.
- [ ] Conflicts and uncertainty are visible.
- [ ] The research summary matches the approved episode scope.
- [ ] The source order is this series' (NIST/CSRC and RFCs, advisories, vendor blogs, papers), and a claim
      that rests only on a secondary source says so.
- [ ] Each security claim is one of the four kinds and is stated as that kind; an incident's date is kept
      apart from its advisory's date.
- [ ] Every algorithm's status is given: final FIPS, draft, or selected but not standardized.
- [ ] Every artifact the film will show was recorded from a real run, or is labelled illustrative.
- [ ] `sources.md` opens with the title line and carries the course reference on line 3.
- [ ] Search was free and keyless; pages that could not be opened are listed as unverified.
- [ ] The explanation started from the approved source library for this level, and every core
      claim is still verified against a standard — the library never replaces verification.
- [ ] Nothing personal: no site address, repository or path that could reach the film (`AGENTS.md`).

## Boundaries and handoff
- Do not write or modify the narration script.
- Do not design storyboards or Remotion scenes.
- Do not silently change the curriculum or episode brief.
- Do not present an unverified claim as established fact.
- Do not approve anything: Gate 2 and Gate 3 are Suren's (`AGENTS.md`), and a claim is settled by its
  source, never by this skill's say-so.
- Hand `sources.md` and the claim ledger to `technical-instructional-script`.
