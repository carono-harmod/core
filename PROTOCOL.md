# Harmod Core Protocol

Identifier: harmod.core. Candidate specification version: 0.2.0-draft.1. Historical laboratory protocol identifier: 0.2. Status: draft; no production conformance claim.

## Scope and terminology

Core is a domain-neutral mechanism connecting independent implementations. A contract is a versioned agreement defining operations, input/output schemas, observable semantics and failures. A module implementation declares provided and required contracts. A composition selects modules, bindings, private groups and enabled extensions. The core does not define application data, package distribution, programming language, or transport.

Normative terms follow BCP 14. The linked schemas define document shape; the requirements below define semantics. An implementation MAY expose a native interface or an IPC transport, provided the observable behavior is equivalent. Transport, serialization framing, executable loading, process sandboxing and production capability authorization remain explicit open specifications.

## Registration and compatibility

- CORE-001: Core MUST start with zero modules. It MUST reject duplicate implementation IDs, unknown declared contracts, duplicate dependency aliases and unsupported protocol versions.
- CORE-002: A provider MUST implement every operation it declares. Consumers MUST reference contracts by ID and exact version, not provider language, label or internal file structure. The candidate matches versions exactly; version negotiation is not defined.
- CORE-003: Composition MUST store explicit bindings separately from provider and consumer source. A binding resolves only a declared alias to an enabled provider of the exact contract version. An explicitly selected unavailable provider MUST NOT be silently replaced.
- CORE-004: With no explicit binding, exactly one accessible enabled compatible provider may resolve; zero MUST report UNAVAILABLE, multiple MUST report AMBIGUOUS. Undeclared aliases MUST fail. Required dependency cycles MUST fail. Optional dependencies do not prevent readiness, but failed invocation MUST return a defined error.

## Invocation and results

- CORE-005: The public invocation is the abstract envelope in schemas/invocation.schema.json. Core MUST determine caller identity from the invocation boundary and MUST NOT trust arbitrary caller identifiers. It MUST check access and readiness, exact contract and operation, and input schema before invoking the handler.
- CORE-006: Core MUST validate output against the same operation's output schema. Every call returns either success with a result or failure with a machine-readable code and human-readable message, never both. Asynchronous completion MUST be supported. Invalid input/output MUST fail explicitly.
- CORE-007: Context is a separate, optional technical JSON object. It MUST NOT redefine a domain contract, grant access or be used to assume adoption of domain-specific fields. The runtime MUST isolate contexts across independent requests. Limits are implementation/configuration policy, not business contracts.
- CORE-008: Modules MUST declare dependencies and use the public interface; a new module MUST NOT edit existing module source, manifests or contracts. Activation of an adapter or extension is an explicit integrator decision.

## Scoped modules and extensions

- CORE-009: A composite group MUST declare one public facade and private children. External discovery, direct invocation and binding MUST NOT expose private providers; internal calls are permitted within their group subject to declared dependencies. Overlapping groups MUST be rejected in this candidate; nested scopes are not yet specified.
- CORE-010: Each public operation MUST support one neutral interception mechanism, explicitly enabled by composition. Selector scope can be global, group, provider, exact contract/version or operation. The chain is ordered and snapshotted for the call. Registration alone MUST NOT activate a policy. No active chain may be bypassed by selecting a specific provider.
- CORE-011: An extension may validate, reject, transform within the same contract, or pass control using a one-use continuation. The result returns through the executed chain in reverse order. Validate every input/output boundary; incompatible transformation requires a separately declared adapter.
- CORE-012: Reused continuations, recursive calls, invalid output, and unavailable active extensions MUST fail explicitly; no silent fallback. A policy's active status MUST NOT be silently changed mid-call.
- CORE-013: Core SHOULD expose actual request/result/error events with correlation, caller, provider, contract, version and operation. Diagnostic payload logging MUST be opt-in and MUST NOT grant authority. No domain-specific behavior belongs in the core.

## Candidate error vocabulary

UNAVAILABLE, AMBIGUOUS, UNDECLARED, CYCLE, PRIVATE_SCOPE, UNKNOWN_CONTRACT, UNKNOWN_OPERATION, INVALID_INPUT, INVALID_OUTPUT, INVALID_CONTEXT, EXTENSION_UNAVAILABLE, CONTINUATION_REUSED, EXECUTION_ERROR. Error messages are informative; clients compare codes, not message text. Registration/configuration validation errors may be reported before a call is accepted. No claim is made that every historical runtime error code already conforms.

## Conformance and open points

Use the independent cases under conformance/. All applicable mandatory cases must pass against a pinned specification. The current JavaScript experiment is not certified against this draft. Timeout/deadline/cancellation, durable recovery, deterministic resource lifecycle, authenticated cross-process identity, permissions and nested scopes require further specifications and independent tests before production approval.
