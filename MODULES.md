# Module Development

Candidate protocol 0.2. Language-independent. This document describes intended rules; the historical implementation is experimental.

## Roles

The contract author defines publicly observable semantics, schemas, errors and independent cases. The provider implements the published contract without knowing consumers. The consumer declares a contract via a local alias without knowing its provider. The integrator chooses implementations, explicit bindings and activation without modifying their sources. The core implements only the generic protocol. Roles may be held by one person, but their artifacts are distinct.

## Contract first

An independent contract MUST specify its unique namespace, ID, exact version, owner, operation names, input/output schemas, required fields, values and units, preconditions, observable results, errors, access, state, side effects, retries, concurrency and cancellation where applicable. Include independent minimal valid, invalid and boundary cases. The generic envelope and domain contract are separate. Do not infer operations from similar names, invent future contracts without a concrete scenario, or change core source for a domain contract.

## Manifest

See [manifest schema](schemas/manifest.schema.json). Implementation ID, implementation version, protocol version and cited contract versions are independent. Labels are display-only; dependency aliases are local. Each declared contract must exist and every provided operation must be implemented. Document configuration and state export/import separately. Exact matching is the candidate rule; compatibility ranges and production transport are not yet approved. Missing or incompatible capabilities fail explicitly.

## Composition and binding

Store binding (consumer ID, alias, provider ID) outside the modules. Zero providers: unavailable; exactly one: unambiguous choice; more than one: explicit selection. An explicitly selected disabled provider is not automatically replaced. Required unavailable dependencies block readiness; optional dependencies fail when called, not at readiness. Required cycles are forbidden. No direct imports, internal tables, foreign configuration files or internal handlers; all interaction uses declared contracts and authorized boundaries.

## Verification and change

Implement against the published contract without inspecting future neighbors' internals. Verify discovery reflects declarations and actual calls produce semantic results. Test invalid input/output, missing and incompatible dependencies, replacement and no hidden fallback. Disable and replace a provider without changing core or consumer. Preserve original fixture and observed error if mismatched; fix the contract only if the normative contract is deficient; fix the implementation if it violates a clear contract. For a genuine universal protocol defect, add a domain-neutral regression case. Publish incompatible versions separately, with explicit adapters when required; rollback is configurable and state migration is distinct. Report pass, fail and unexecuted results; appearance or compilation is not acceptance.

## Composite module

A group declares a unique ID, public facade and private children. Only facade contracts are externally visible. Internal members use declared contracts within their allowed scope. External direct access and binding to private implementations fail. Caller identity is runtime-assigned; operator inspection is not authorization. Overlapping groups are forbidden in the candidate; nesting and selective exports require tests. This is logical API scope, not process isolation.

## Extensions and third-party module ownership

Every published operation supports a generic extension boundary. Authors need not anticipate hooks or change their code; see [Extensions](EXTENSIONS.md). Existing modules and contracts are treated as immutable dependencies, with file hashes verified during integration (line-ending normalization may be explicitly declared). If integration is impossible, prove the universal protocol gap separately rather than editing third-party source. The constructor is a lab tool, not the implementation of its simulated entry modules.

Publishing an interface or adapter does not oblige other parties to adopt it. A publisher declares its own version and dependencies; consumers voluntarily declare support; the integrator explicitly selects bindings and extensions. No automatic format guessing, implicit conversions, or domain agreements hidden in the technical context. A newly published interceptor does not activate itself. An incompatible input requires a versioned interface and selected adapter. Acceptance must prove the new path works, the old input rejects the incompatible payload, disabling the adapter preserves the old path, and existing module hashes are unchanged.

## Prototype limits

The laboratory runtime does not establish production executable-code isolation, authorization, deadlines, cancellation, persistence, crash recovery, migration or cross-process interoperability. No such guarantees are inferred from tests.
