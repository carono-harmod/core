# Harmod Specification Standard

Status: adopted development approach; initial standard, version 0.1.0.
Scope: the core protocol, independent module specifications, implementation repositories, and conformance tests.

## 1. Specification as the source

Harmod follows Spec-Driven Development (Spec-as-Source) and Contract-Driven Development. Authoritative specifications describe observable behavior independently of implementation language, operating system, build system, delivery mechanism, or UI. Implementations are independently replaceable and can be generated or maintained by humans or AI.

A specification repository MUST contain the normative specification, versioned machine-readable contracts and manifest schemas, and independent conformance cases. Implementation repositories reference the exact specification release. They MUST NOT silently redefine it. A release is accepted only after its implementation passes the applicable conformance suite.

## 2. Normative language

Use the requirement levels in BCP 14 (RFC 2119 and RFC 8174). Uppercase MUST and MUST NOT denote requirements and prohibitions; SHOULD and SHOULD NOT denote recommendations with justified exceptions; MAY denotes optional behavior. Separate normative requirements from non-normative examples, rationale and implementation notes.

Use stable requirement identifiers (for example, CORE-001); do not recycle identifiers. Write one testable obligation per requirement and identify the responsible role, preconditions, observable outcome, and failure behavior. Avoid vague statements such as "works correctly" or "where possible".

Use RFC 7322 as a style and structure reference, not as a requirement that Harmod documents be IETF RFCs.

## 3. Specification structure

Each specification MUST identify its title, stable identifier, version, status, scope, owner, and applicable protocol versions. Include:

1. Purpose, scope, non-goals and terminology.
2. Public contracts and capabilities, explicitly declared dependencies and optional extensions.
3. Normative behavioral requirements and invariants.
4. Inputs, outputs, errors, state, side effects, access rules, concurrency, cancellation, and retry semantics where applicable.
5. Machine-readable schemas and examples with exact versions.
6. Conformance cases, requirement-to-test traceability, and compatibility criteria.
7. Changes, deprecated behavior, security considerations and normative references.

Treat unspecified behavior as unspecified, not permission to invent it. Mark unresolved decisions explicitly. Keep implementation advice separate.

## 4. Naming and versioning

Use stable lowercase kebab-case repository/module slugs; use publisher-qualified, dot-separated capability identifiers and explicit operation names. These are Harmod conventions, not RFC requirements. Distinguish contract identity from module implementation identity. Labels and display names are not routing keys.

Use Semantic Versioning 2.0.0 for released specifications, contracts and implementations. Track protocol, contract and implementation versions separately. Incompatible public changes require a new major version; compatible additions use a minor version; compatible corrections use a patch version. Released versions MUST NOT be silently rewritten. A compatibility claim MUST be supported by conformance evidence. Legacy experimental version identifiers are not automatically upgraded by this document.

Represent data schemas in JSON Schema Draft 2020-12, with explicit schema dialect and stable schema identifiers. Schema validation proves shape, not semantic correctness. Protocol and operation semantics remain normative in the specification.

## 5. Independent implementation and composition

A module publisher MAY offer new contracts, implementations or adapters. No other module is obliged to adopt them. Integrators explicitly select and bind compatible versions. An adapter MUST declare the source and target contracts and its transformation. Do not infer compatibility from names or shared context fields.

Existing modules, contracts and published artifacts MUST NOT be changed to accommodate an unrelated module. A failed integration identifies either a real contract gap or an implementation defect; propose the narrowly scoped change to the relevant owner. Technical permissions and isolated workspaces must enforce these boundaries; written instructions alone are insufficient.

Package installation and version locking are separate from runtime architecture. npm or manual installation may deliver identical artifacts; neither defines the module interaction protocol.

## 6. Conformance and release

Define tests before an independent implementation. Use portable fixtures and an external runner or equivalently specified test protocol. Test valid, invalid and boundary inputs, observable outputs and errors, optional and missing dependencies, incompatible versions, unauthorized access, provider replacement, and state/side effects where applicable. For a protocol change, test across independent implementations when available.

A test report MUST identify the exact specification, contract, implementation and fixture versions, environment, and passed, failed or unexecuted cases. Compilation alone is not conformance. Do not alter expected results to accommodate an implementation. A failing test against an ambiguous specification requires clarification by the specification owner.

## 7. Extensible boundaries and minimal responsibility

A module SHOULD define the smallest coherent responsibility, not a fixed list of unrelated representations, policies, channels, or behaviors. Treat variable data types, encodings, processing strategies, lifecycle protocols and integrations as independently publishable versioned capabilities when they can evolve separately. Do not create unnecessary wrappers or speculative modules; split where an independent capability has a concrete use or independently evolving contract.

A base module MUST NOT enumerate a closed set of future extensions as a condition of its general responsibility. New capability adoption MUST be explicit and voluntary through the composition, declared interfaces, adapters or the generic extension mechanism. Existing base specifications, implementations and consumers remain unchanged when a compatible independent capability is added, disabled, replaced or removed. An extension MUST NOT introduce an implicit data-format agreement or grant privileges through the technical context.

Before accepting a module design, demonstrate a concrete independent extension scenario and verify that an unrelated future capability can be connected without changes to the module's source, manifest, existing contracts or the core. If this cannot be expressed through the existing generic protocol, record a minimal reproducible gap and obtain an explicit decision before extending the protocol. Do not solve a local limitation by hardcoding a domain rule in the core.
## Normative sources

- BCP 14 / RFC 2119: https://www.rfc-editor.org/rfc/rfc2119
- RFC 8174: https://www.rfc-editor.org/rfc/rfc8174
- RFC 7322 (style reference): https://www.rfc-editor.org/rfc/rfc7322
- JSON Schema Draft 2020-12: https://json-schema.org/draft/2020-12/
- Semantic Versioning 2.0.0: https://semver.org/spec/v2.0.0.html

The existing laboratory runtime and module conventions remain experimental until their individual specifications and independent conformance suites are established. This standard does not automatically convert or publish those implementations.