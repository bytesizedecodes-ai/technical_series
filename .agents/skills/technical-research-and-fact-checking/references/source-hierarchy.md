# Source hierarchy and research practice

## Where explanations come from — the approved library
Find the *explanation* in `docs/curriculum/source-library.md` (adopted 2026-12-13,
extending the 2026-12-12 list), picked by learner level: beginner-friendly and visual first (Khan
Academy Cryptography, CrypTool Online, Computerphile, Cloudflare Learning Centre), university
materials as supplements, and research papers only for advanced episodes (Levels 4–6, after the
fundamentals). The library never replaces verification: every core claim is still checked against
the order below. Never copy another educator's script, diagrams or presentation; check licensing
before reproducing anything.

## This series' order
The proven order of the series, kept when the skills were consolidated on 2026-12-12:

1. **NIST/CSRC and IETF RFCs** — the standards.
2. **NSA/CISA/NCSC advisories.**
3. **Vendor security blogs** (Google, Cloudflare, Microsoft) **and official project documentation.**
4. **Peer-reviewed papers.**

- **If a claim survives only on a secondary source, say so in `sources.md`.**
- A core protocol, cryptographic or security claim is never left on a secondary source alone: it stays
  *unresolved* in the claim ledger until a primary source is found.

## Preferred source types
The general hierarchy, reusable outside this series. Where it and the order above differ, the order above wins.

| Priority | Source type | Best use |
|---|---|---|
| 1 | Standards, RFCs, formal specifications | Normative protocol and algorithm behaviour |
| 2 | Official documentation and release notes | Product behaviour, supported configuration, version changes |
| 3 | Peer-reviewed research and recognised technical books | Research findings, formal analysis and deeper explanation |
| 4 | Official advisories and vulnerability databases | Vulnerability facts, affected versions and mitigations |
| 5 | Reputable secondary sources | Context, alternative explanations and discovery leads |

## Important distinctions
- A standard describes specified behaviour; it does not prove every implementation follows it.
- Vendor documentation describes that vendor's product and version; do not universalise it.
- A research paper's result is bounded by its assumptions, methods and publication date.
- A vulnerability record may be incomplete or later revised; check the original advisory.
- A secondary source is not a substitute for an accessible primary source on a core claim.
- An incident's date is not its advisory's date: record both, apart.

## Source record fields
Record:
- exact title;
- author or issuing organisation;
- publication or revision date;
- version / standard number;
- URL;
- relevant section, clause, page or paragraph;
- date accessed;
- claims supported;
- limitations.

## Research discipline
Use exact source wording only when necessary and keep quotations short. Prefer precise paraphrase with a traceable section reference. Never fabricate a citation, section number or publication date.

Do not cite a search-result snippet as evidence when the underlying source can be opened. Search is free and
keyless only (`AGENTS.md`: no paid search or reader tools — free keyless web search and fetch, or `curl`). A
page that cannot be opened is a claim not made: list it under the unverified items.
