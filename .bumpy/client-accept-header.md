---
'graphql-http': patch
---

The client now prefers `application/graphql-response+json` over `application/json` by default and respects custom `Accept` headers.
