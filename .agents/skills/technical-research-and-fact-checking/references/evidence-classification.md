# Evidence classification

Every claim in `sources.md` carries two different things, and both are needed: its **kind** (what sort of
statement it is) and its **evidence** (what backs it). Then its **status**.

## The claim's kind — four, required by this series
The series has required this of every episode since its first one. Every claim is one of:

| Kind | The claim says |
|---|---|
| Demonstrated attack | It was actually done — a command ran, a key was recovered, a byte leaked |
| Theoretical weakness | It follows from the design or the analysis, and nobody has shown it in practice |
| Research finding | A paper or a study reports it, within its assumptions |
| Policy recommendation | A standard, a law or a regulator asks for it |

Three rules, verbatim from the series' first skill:

- Never say a scheme is broken without a demonstrated attack.
- Never present a research result as exploitation.
- Separate an incident's date from its advisory's date.

In the `Class` column of the claims table, ep05 wrote the kind in its own words (`demonstrated`, `standard`,
`vendor statement`, `policy requirement`, `source code`); the four kinds are the floor beneath them.

## The evidence label
Use these labels in the claim ledger.

| Label | Meaning | Script treatment |
|---|---|---|
| Specified | Explicitly defined by a standard or specification | State within the specification's scope |
| Officially documented | Stated by an authoritative project/vendor source | Attribute to the product/version where needed |
| Empirically observed | Supported by a study, test or incident evidence | Include method/context and avoid universal claims |
| Interpreted | Reasoned conclusion from evidence | Phrase as analysis, not a direct specification |
| Simplified model | Deliberate teaching abstraction | Explicitly say it is simplified |
| Disputed | Credible sources disagree | Explain the disagreement or omit the claim |
| Unresolved | Evidence is missing or insufficient | Do not teach as fact |

## Status values
- **Verified:** source directly supports the claim in the stated context.
- **Qualified:** claim is broadly supportable but needs a caveat, scope or attribution.
- **Unresolved:** not sufficiently supported; exclude or explicitly flag for human decision.

## Standards status
When an algorithm appears, its status appears with it: **final FIPS**, **draft**, or **selected but not yet
standardized** (FN-DSA and HQC as of 2026). Never present an in-development scheme as finished.

## Claim ledger example
The table in `sources.md` (its full columns are in the skill's output contract):

| ID | Claim | Kind · Evidence | Source / section | Verbatim / value | Scope | Caveat | Status |
|---|---|---|---|---|---|---|---|
| C-01 | [Claim] | [Kind] · Specified | [RFC / section] | [The source's words] | [Version] | [Qualification] | Verified |

Never promote an interpreted, simplified, disputed or unresolved statement to “verified” without new evidence.
