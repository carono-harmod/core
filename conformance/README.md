# Core Conformance Cases

These cases specify observable behavior, not implementation code. A runner in each implementation repository maps the fixture contract, declared providers, consumers and extensions into that runtime's interface. The cases are candidates; their results have not been certified across independent implementations.

The fixture echo contract has operation run with string input and string output. Providers A and B prepend their respective names to input; an extension E prepends E before continuation and appends E to its success result. The runner must record actual handler calls and compare the expected outcome and call order. For a refusal or schema error, check the error code, not human-readable message text. A case must use a fresh fixture unless its steps explicitly share state. No language or package manager is prescribed.

Record each case as PASS, FAIL or NOT_RUN with the exact specification and implementation revisions. Extend the fixture suite for further protocol areas before production certification.
