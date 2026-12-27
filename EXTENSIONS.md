# Universal Contract Extension Points

Status: candidate generic interception mechanism. Production execution and nested scopes remain unapproved.

Any published contract operation MUST be extensible at the generic invocation boundary without application-specific hooks, future knowledge or source edits. One mechanism applies across external clients, nested module calls, explicitly targeted providers and composite groups. Public API routes MUST NOT bypass an active chain. Direct handler access is not a public interface.

## Scope and declaration

The unit of interception is an operation of an exact versioned contract after availability and access checks. Selectors may target all calls (explicit global activation only), a group, a provider, a contract and exact version, or one operation with additional scope constraints. Unknown selectors MUST be rejected, not ignored. Future nested scopes need a separate specification. Do not enumerate original consumers.

An extension is a module with its own identity, version, declared dependencies and machine-readable supported selectors; it does not masquerade as a second provider merely to intercept. See [manifest schema](schemas/manifest.schema.json). Example declaration (informative):
```json
{"id":"example.filter","protocol":"0.2","version":"0.1.0","provides":[],"requires":[],"intercepts":[{"contract":"example.text","version":"1.0","operation":"submit"}]}
```
The composition explicitly activates a module and selector in order; see [composition schema](schemas/composition.schema.json). Activation grants no additional resource or private-scope permissions.

## Execution

1. Determine actual caller, target, contract/version, operation and input.
2. Check access, compatibility and input schema.
3. Snapshot the active ordered extension chain.
4. Invoke the first extension. It may validate, transform within the same contract, refuse, or invoke the next stage through its one-use continuation and inspect or transform its result.
5. The last continuation invokes the original handler. Results return through only the executed stages in reverse order.
6. Validate final output and return the outcome to the original caller.

The same around/continuation mechanism supports before and after. Short-circuiting is allowed only with a valid contract result or explicit refusal. A continuation belongs to exactly one invocation, does not resolve another provider or restart the chain, and is one-use by default to avoid repeated side effects. Repeat/retry behavior must be explicit in the contract. Every intermediate input and output must conform; an incompatible transform needs a separate adapter.

## Order, failures and access

Order is determined by composition, not installation time. Recursive interceptions and repeated continuation calls fail explicitly. An unavailable or failed active mandatory extension fails closed; deactivation is an explicit configuration change. Choosing a different provider is not an escape. An external extension cannot access private children just because it intercepts a facade; an internal extension operates in its permitted scope. Extensions cannot bypass authorization. Record the actual contract, provider, chain, start and outcome; payload logging requires explicit authorization. Configuration changes affect new calls, not an in-flight chain.

## Conformance

Verify that baseline paths remain unchanged without an activated extension; that explicit activation intercepts direct, web and future consumers without their source edits; that alternate selected providers are intercepted; that unrelated operations are not intercepted by targeted filters and global activation covers new operations; ordered nested extensions return actual data in reverse; rejection stops handler execution; unavailable active policy does not silently bypass; invalid data, recursion, continuation reuse and crossing scope fail; deactivation restores baseline; and the inspector shows actual events but suppresses the inner animation of collapsed groups.

The historical experiment found that a second provider introduced ambiguity and direct invocation bypassed the wrapper; the generic mechanism was introduced in response. Historical tests are evidence only. They do not establish production safety, nested groups, selective exports, persistent audit, cancellation or crash guarantees. The illustrative filter marker is not a real security policy.
