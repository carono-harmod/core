# Harmod Core Specification

This repository is the authoritative, language-independent specification of the Harmod core protocol. It contains no runtime implementation. The current candidate is a laboratory protocol, not a production-certified release.

- [Specification standard](SPECIFICATION-STANDARD.md): authoring, ownership and versioning.
- [Core protocol](PROTOCOL.md): normative obligations and explicit open points.
- [Module development](MODULES.md) and [extensions](EXTENSIONS.md): detailed candidate rules.
- [Machine-readable schemas](schemas/): declarations and abstract envelopes.
- [Conformance cases](conformance/): portable, implementation-independent test requirements.

Implementations live in separate repositories, such as `core-js`, which preserves the experimental JavaScript reference runtime. Each implementation must reference an exact specification revision and independently demonstrate conformance. The old laboratory commit history is retained for traceability; no runtime is shipped from this specification's current tree.

Package delivery and the runtime protocol are independent.
