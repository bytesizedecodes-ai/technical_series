# Evidence classification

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

## Claim ledger example
| ID | Claim | Evidence | Source / section | Scope | Caveat | Status |
|---|---|---|---|---|---|---|
| C-01 | [Claim] | Specified | [RFC / section] | [Version] | [Qualification] | Verified |

Never promote an interpreted, simplified, disputed or unresolved statement to “verified” without new evidence.
