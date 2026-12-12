# Technical verification checklist

## Cryptography
- [ ] Primitive, mode and construction are named precisely.
- [ ] Key sizes, nonce/IV requirements and parameter constraints are correct.
- [ ] Authentication and integrity claims are distinguished from confidentiality.
- [ ] Security claims state assumptions and relevant limitations.
- [ ] Deprecated or weak algorithms are identified as such.

## Protocols and networking
- [ ] Message order and roles match the specification.
- [ ] Handshake, state transitions and error paths are not invented.
- [ ] Version differences are explicit.
- [ ] A simplified diagram is labelled as simplified.
- [ ] Transport, application and cryptographic layers are not conflated.

## Systems, cloud and DevOps
- [ ] Commands and configuration are valid for the stated platform/version.
- [ ] Defaults are distinguished from examples and recommendations.
- [ ] Permissions, trust boundaries and operational risks are explained.
- [ ] Destructive commands are avoided or clearly guarded.
- [ ] Product-specific behaviour is not presented as universal.

## AI and machine learning
- [ ] Model, release and capability claims are version-aware.
- [ ] Benchmark claims include context and are not overgeneralised.
- [ ] Training, inference and deployment concepts are distinguished.
- [ ] Limitations and uncertainty are represented fairly.

## Final evidence review
- [ ] Each key claim maps to evidence.
- [ ] The evidence supports the exact wording.
- [ ] Dates and versions are current enough for the episode.
- [ ] Unknowns are explicitly recorded.
