---
name: technical-research-and-fact-checking
description: Research and verify technical claims for educational episodes using authoritative primary sources, version-aware evidence, traceable citations and explicit uncertainty. Use after episode planning and before instructional scripting.
---

# Technical Research and Fact-Checking

## Objective
Produce a traceable evidence base for a technical episode. Every material technical claim used in the eventual script must be supported, correctly scoped and current for the stated version or context.

## Activation
Use after an episode brief exists and before final narration is written. It may also be used independently to audit an existing technical explanation.

## Required inputs
- `build/<ep>/episode-brief.md`;
- applicable curriculum and project instructions;
- any existing script or claims that need auditing.

If no episode brief exists, ask for one or invoke `technical-episode-planning` first. Do not guess the intended scope.

## Source hierarchy
Prefer, in order:
1. Standards and specifications: RFCs, NIST publications, ISO/IEC material where accessible, protocol specifications and formal standards.
2. Official project/vendor documentation and official release notes.
3. Peer-reviewed papers, conference proceedings and books from recognised technical publishers.
4. Reputable security advisories, vulnerability databases and incident reports.
5. High-quality secondary explainers for context only.

Blogs, forums, videos and social posts may identify leads or practical experiences, but must not be the sole support for a core protocol, cryptographic or security claim.

Use the source hierarchy reference for detailed handling.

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

### 7. Record unresolved issues
List claims that could not be verified, missing source access, version uncertainty and questions requiring expert or human review.

### 8. Handoff
Provide a concise research summary and claim ledger for `technical-instructional-script`. The script skill must preserve qualifications and not strengthen claims beyond the evidence.

## Output contract
Create `build/<ep>/sources.md` with:

1. Research scope and date checked
2. Source list with title, organisation/author, version/date, URL and relevant section
3. Claim ledger:
   - claim ID;
   - proposed claim;
   - evidence classification;
   - supporting source and exact section;
   - scope/version;
   - caveat or qualification;
   - status: verified / qualified / unresolved
4. Technical mechanism notes
5. Verified terminology and definitions
6. Version and implementation caveats
7. Teaching examples and their status (real, reproducible, simplified or hypothetical)
8. Disagreements, gaps and unresolved questions
9. Research summary for the scriptwriter

Follow existing repository conventions if they differ, and report any deviation.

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

## Boundaries and handoff
- Do not write or modify the approved narration script.
- Do not design storyboards or Remotion scenes.
- Do not silently change the curriculum or episode brief.
- Do not present an unverified claim as established fact.
- Hand `sources.md` and the claim ledger to `technical-instructional-script`.
