# Changelog


## 1.23.3
<sub>2026-12-17</sub>

- [#172](https://github.com/graphql/graphql-http/pull/172)  *(patch)* Thanks [@enisdenjo](https://github.com/enisdenjo)!
  The client now prefers `application/graphql-response+json` over `application/json` by default and respects custom `Accept` headers.
- [#173](https://github.com/graphql/graphql-http/pull/173)  *(patch)* Thanks [@enisdenjo](https://github.com/enisdenjo)! - Respect `Accept` header quality weights when selecting the response media type.
- [#162](https://github.com/graphql/graphql-http/pull/162)  *(patch)* Thanks [@Beehtrix](https://github.com/Beehtrix)! - Fix the client to match response media types case-insensitively.
- [#163](https://github.com/graphql/graphql-http/pull/163)  *(patch)* Thanks [@Beehtrix](https://github.com/Beehtrix)!
  Handle unordered Content-Type parameters and quoted charsets in Content-Type and Accept, and preserve literal question marks in GET query strings.

## 1.23.2
<sub>2026-12-17</sub>

- [#167](https://github.com/graphql/graphql-http/pull/167)  *(patch)* Thanks [@enisdenjo](https://github.com/enisdenjo)!
  Deliver GraphQL error responses regardless of HTTP status in the client ([#164](https://github.com/graphql/graphql-http/pull/164))
- [#167](https://github.com/graphql/graphql-http/pull/167)  *(patch)* Thanks [@enisdenjo](https://github.com/enisdenjo)! - Limit request body size in all `use` handlers ([#165](https://github.com/graphql/graphql-http/pull/165))

## [1.23.1](https://github.com/graphql/graphql-http/compare/v1.23.0...v1.23.1) (2026-09-28)


### Bug Fixes

* **express:** document resolver response manipulation ([#157](https://github.com/graphql/graphql-http/issues/157)) ([0441e4f](https://github.com/graphql/graphql-http/commit/0441e4fe8dd520b553221a587c2ccf03babaf82d))

# [1.23.0](https://github.com/graphql/graphql-http/compare/v1.22.4...v1.23.0) (2026-08-07)


### Bug Fixes

* add support for GraphQL v17 ([#156](https://github.com/graphql/graphql-http/issues/156)) ([ae03a11](https://github.com/graphql/graphql-http/commit/ae03a1189af5a1b4d22c331d4031d02cb72a066b)), closes [#155](https://github.com/graphql/graphql-http/issues/155)
* **audits:** avoid false positives in 9ABE ([#148](https://github.com/graphql/graphql-http/issues/148)) ([5587c03](https://github.com/graphql/graphql-http/commit/5587c034bcf8a9d13079c0e7cdf4572588fa45ed))
* **audits:** inconsistency between D6D5 and 6A70 ([#147](https://github.com/graphql/graphql-http/issues/147)) ([eac6dc8](https://github.com/graphql/graphql-http/commit/eac6dc89a5606fefc5dceff6fa9201a0fc1727c2))
* **audits:** incorrect status code range ([#145](https://github.com/graphql/graphql-http/issues/145)) ([08b4ed2](https://github.com/graphql/graphql-http/commit/08b4ed2cb320d9bc78d96c3801f1f6bed5c61553))


### Features

* **audit:** graphql-response+json parsing failure handling ([#149](https://github.com/graphql/graphql-http/issues/149)) ([81e6a07](https://github.com/graphql/graphql-http/commit/81e6a070f2dd198194cd3e7f1bab51bf2e04c13f))

## [1.22.4](https://github.com/graphql/graphql-http/compare/v1.22.3...v1.22.4) (2025-01-17)


### Bug Fixes

* **use/@netlify/functions:** Pass the headers to netlify handler ([cd1523f](https://github.com/graphql/graphql-http/commit/cd1523f261946b97f0237444802fea760752b767))

## [1.22.3](https://github.com/graphql/graphql-http/compare/v1.22.2...v1.22.3) (2024-11-20)


### Bug Fixes

* **handler:** Response options `status` and `statusText` are optional ([38a0191](https://github.com/graphql/graphql-http/commit/38a019179e5ee0322344ca6c31103e7bb6643fa0)), closes [#133](https://github.com/graphql/graphql-http/issues/133)

## [1.22.2](https://github.com/graphql/graphql-http/compare/v1.22.1...v1.22.2) (2024-11-07)


### Bug Fixes

* **use/koa:** Use the parsed request body rather than ctx.body ([#132](https://github.com/graphql/graphql-http/issues/132)) ([9f8b1f1](https://github.com/graphql/graphql-http/commit/9f8b1f1e3b979d6d57fa5c3033a1ffae0c20d0e8))

## [1.22.1](https://github.com/graphql/graphql-http/compare/v1.22.0...v1.22.1) (2024-04-10)


### Bug Fixes

* **audit/render:** Omit `set-cookie` header and html body ([#116](https://github.com/graphql/graphql-http/issues/116)) ([1c5c744](https://github.com/graphql/graphql-http/commit/1c5c7447e4f981905917a1c849eb62142b92cd3d))
* **handler:** Support both utf-8 and utf8 charsets ([94100d6](https://github.com/graphql/graphql-http/commit/94100d6118301b55f89609019d993935ef31ed7e)), closes [#120](https://github.com/graphql/graphql-http/issues/120)
* **use:** Set request readable encoding to utf-8 ([50d3bcd](https://github.com/graphql/graphql-http/commit/50d3bcdee22c0b59d7e1bff254445a0b9a779113)), closes [#118](https://github.com/graphql/graphql-http/issues/118)

# [1.22.0](https://github.com/graphql/graphql-http/compare/v1.21.0...v1.22.0) (2023-08-28)


### Features

* **handler:** Expose `parseRequestParams` from the core and each of the adapters ([#111](https://github.com/graphql/graphql-http/issues/111)) ([2caae00](https://github.com/graphql/graphql-http/commit/2caae009ee88bbe83769ec00885d2c75583e3cfd))

# [1.21.0](https://github.com/graphql/graphql-http/compare/v1.20.0...v1.21.0) (2023-07-17)


### Bug Fixes

* **client:** `graphql` module is not required for runtime ([#102](https://github.com/graphql/graphql-http/issues/102)) ([9049f31](https://github.com/graphql/graphql-http/commit/9049f31c0c9226e3c07f798d8ef01eff95139c87))


### Features

* Use Netlify Functions ([#96](https://github.com/graphql/graphql-http/issues/96)) ([2b1ab14](https://github.com/graphql/graphql-http/commit/2b1ab142e32b524f4ac9a81b0a30bf0333f98761))

# [1.20.0](https://github.com/graphql/graphql-http/compare/v1.19.0...v1.20.0) (2023-07-08)


### Bug Fixes

* **handler:** Don't export `makeResponse`, `getAcceptableMediaType` or `isResponse` ([#98](https://github.com/graphql/graphql-http/issues/98)) ([a638cb4](https://github.com/graphql/graphql-http/commit/a638cb4b13e35ef52d3ef0e1239c232eb8a2f583))
* **handler:** Request params optional properties can also be null ([10a6f06](https://github.com/graphql/graphql-http/commit/10a6f068b9abcaf7ef741c1b7236d22e8653695d))


### Features

* **handler:** Custom request params parser ([#100](https://github.com/graphql/graphql-http/issues/100)) ([b919d7e](https://github.com/graphql/graphql-http/commit/b919d7e096980a876eed729b0f5d0d54c465a438))

# [1.19.0](https://github.com/graphql/graphql-http/compare/v1.18.0...v1.19.0) (2023-06-05)


### Bug Fixes

* **use:** `process` global is not available in all environments and `NODE_ENV` doesn't necessarily depict production vs. development ([d08ead3](https://github.com/graphql/graphql-http/commit/d08ead38a75058607f3b92671ef4ac31bc5640d4))


### Features

* Use uWebSockets.js ([#91](https://github.com/graphql/graphql-http/issues/91)) ([5089f46](https://github.com/graphql/graphql-http/commit/5089f46ac3756848b0b9ecbcb570b80e92948f71))

# [1.18.0](https://github.com/graphql/graphql-http/compare/v1.17.1...v1.18.0) (2023-04-14)


### Bug Fixes

* **audits/server:** Avoid auditing non well-formatted GraphQL-over-HTTP requests ([#62](https://github.com/graphql/graphql-http/issues/62)) ([d72e344](https://github.com/graphql/graphql-http/commit/d72e3444a719c0a9710b8a96201f3cc3d9324ffb))
* **audits/server:** Prefer using POST ([#77](https://github.com/graphql/graphql-http/issues/77)) ([8cd7dfb](https://github.com/graphql/graphql-http/commit/8cd7dfb2e571e7660839681a796ab98fe82f652a))
* **handler:** Stringify errors by exposing only the message ([cabf8a9](https://github.com/graphql/graphql-http/commit/cabf8a98b7e266af15b3e6da1b5d874e8d43a238))


### Features

* **audits:** Notices section for optional recommendations ([#76](https://github.com/graphql/graphql-http/issues/76)) ([b8bdc71](https://github.com/graphql/graphql-http/commit/b8bdc71811a5d21a3f8a60b61f61ddf5ee3445ce))
* **handler:** Error formatter function ([#78](https://github.com/graphql/graphql-http/issues/78)) ([c0eaeb4](https://github.com/graphql/graphql-http/commit/c0eaeb4595abc9d13b624d71a8b72ff22298b706))

## [1.17.1](https://github.com/graphql/graphql-http/compare/v1.17.0...v1.17.1) (2023-03-31)


### Bug Fixes

* Add file extensions to imports/exports in ESM type definitions ([d084a8d](https://github.com/graphql/graphql-http/commit/d084a8d8e83ac65c8fbc07322ca37a2bea8ac372)), closes [#70](https://github.com/graphql/graphql-http/issues/70)
* **audits/server:** Better "must accept UTF-8" test with emoji ([#69](https://github.com/graphql/graphql-http/issues/69)) ([a322d2c](https://github.com/graphql/graphql-http/commit/a322d2c5f457e864ef303a08e8067d65b828f7d2))

# [1.17.0](https://github.com/graphql/graphql-http/compare/v1.16.0...v1.17.0) (2023-03-28)


### Features

* **use/express,use/fastify,use/koa:** Request context with the response ([665175e](https://github.com/graphql/graphql-http/commit/665175eb9cd3dcad6b80df0ace9f168de0cfc42d)), closes [#66](https://github.com/graphql/graphql-http/issues/66)
* **use/http,use/http2:** Request context with the response ([e2cc0cd](https://github.com/graphql/graphql-http/commit/e2cc0cd510383c1626ca2f6fe867a497cb682e52)), closes [#66](https://github.com/graphql/graphql-http/issues/66)

# [1.16.0](https://github.com/graphql/graphql-http/compare/v1.15.0...v1.16.0) (2023-02-13)


### Bug Fixes

* **audits/render:** Clone response to allow re-reading the body ([#55](https://github.com/graphql/graphql-http/issues/55)) ([dd4f5f1](https://github.com/graphql/graphql-http/commit/dd4f5f14a140676786397b65336de9fbec2b66c2))


### Features

* **use:** Deprecate `node` adapter in favor of `http` and `http2` adapters ([f5b0305](https://github.com/graphql/graphql-http/commit/f5b0305034b4139b5d2dc186b9c35df8f26e6612))
* **use:** Each adapter has an adapted `HandlerOptions` interface ([f14a821](https://github.com/graphql/graphql-http/commit/f14a821d06fa48515d8b8d0c047e93f79e50fa11))

# [1.15.0](https://github.com/graphql/graphql-http/compare/v1.14.0...v1.15.0) (2023-02-12)


### Features

* **audits/render:**  Render audit results to HTML with `renderAuditResultsToHTML` ([#53](https://github.com/graphql/graphql-http/issues/53)) ([da32059](https://github.com/graphql/graphql-http/commit/da32059c54fd85ff55ea6924c13ed8cc0dee1aa2))
* Bundle the audits into UMD for browser usage ([a402823](https://github.com/graphql/graphql-http/commit/a40282310f450e48a54fefbebf90518e131d9841))
* Server compliance audit through a website ([#54](https://github.com/graphql/graphql-http/issues/54)) ([f23a689](https://github.com/graphql/graphql-http/commit/f23a689c7cae716a31ee27d87d7dc9f6624a892b)), closes [#8](https://github.com/graphql/graphql-http/issues/8)

# [1.14.0](https://github.com/graphql/graphql-http/compare/v1.13.0...v1.14.0) (2023-02-09)


### Features

* **handler:** Add `validationRules` option for extending or replacing the GraphQL validation rule set ([#51](https://github.com/graphql/graphql-http/issues/51)) ([46c5309](https://github.com/graphql/graphql-http/commit/46c53096cf05b4e4bfa8d140885a615d43042ae1))

# [1.13.0](https://github.com/graphql/graphql-http/compare/v1.12.0...v1.13.0) (2023-01-26)


### Bug Fixes

* **audits/server:** JSON parsing errors format shouldnt be audited ([#47](https://github.com/graphql/graphql-http/issues/47)) ([fae7e59](https://github.com/graphql/graphql-http/commit/fae7e59de63794f2a1d7f1d017f127571b68662f))


### Features

* **audits:** Every audit should have a globally unique ID ([#49](https://github.com/graphql/graphql-http/issues/49)) ([8f6d4f1](https://github.com/graphql/graphql-http/commit/8f6d4f1238f739c818cedcf9d601ef7b39af2386))

# [1.12.0](https://github.com/graphql/graphql-http/compare/v1.11.0...v1.12.0) (2023-01-20)


### Bug Fixes

* **audits/server:** Check the actual content encoding instead of the indication ([#41](https://github.com/graphql/graphql-http/issues/41)) ([67778a8](https://github.com/graphql/graphql-http/commit/67778a889bd31fdc8d55a1e905f04e084af5772b))
* **handler:** Response maker handles errors correctly ([#45](https://github.com/graphql/graphql-http/issues/45)) ([5a10e0b](https://github.com/graphql/graphql-http/commit/5a10e0bb28b5f01f821330c0be655933faa3b88c))


### Features

* **audits/server:** Server response in failing audits ([#39](https://github.com/graphql/graphql-http/issues/39)) ([4385ecb](https://github.com/graphql/graphql-http/commit/4385ecb6cc6de7881ca4356ed2149dd1a64f788a))

# [1.11.0](https://github.com/graphql/graphql-http/compare/v1.10.0...v1.11.0) (2023-01-04)


### Features

* **use:** Add Koa integration ([#33](https://github.com/graphql/graphql-http/issues/33)) ([e3b85ff](https://github.com/graphql/graphql-http/commit/e3b85ff901dfa6ec16cbb0b2f769a447e6829347))

# [1.10.0](https://github.com/graphql/graphql-http/compare/v1.9.0...v1.10.0) (2022-12-24)


### Features

* **handler:** Accept a GraphQL execution rootValue ([0f04fa2](https://github.com/graphql/graphql-http/commit/0f04fa21aaf3c105ea2a173e482c85b6e3649a10)), closes [#30](https://github.com/graphql/graphql-http/issues/30)

# [1.9.0](https://github.com/graphql/graphql-http/compare/v1.8.0...v1.9.0) (2022-11-28)


### Bug Fixes

* **audits/server:** `url` option can also just be a Promise ([8844aea](https://github.com/graphql/graphql-http/commit/8844aea1dd28145834430be304394e28fa6e04bb))


### Features

* **audits/server:** Test that `null` is allowed for body parameters ([#28](https://github.com/graphql/graphql-http/issues/28)) ([2dee4ff](https://github.com/graphql/graphql-http/commit/2dee4ff6a9d89c5e079c102567b4138668038b48))

# [1.8.0](https://github.com/graphql/graphql-http/compare/v1.7.2...v1.8.0) (2022-11-21)


### Features

* **audits/server:** Support functions for the `url` option ([f4d20a9](https://github.com/graphql/graphql-http/commit/f4d20a9f5ba9d6298c4cb1b4806fb13b37b3c42a)), closes [#24](https://github.com/graphql/graphql-http/issues/24)

## [1.7.2](https://github.com/graphql/graphql-http/compare/v1.7.1...v1.7.2) (2022-11-18)


### Bug Fixes

* **handler,audits/server:** application/json is the default when accept is missing until watershed ([#23](https://github.com/graphql/graphql-http/issues/23)) ([050fdfe](https://github.com/graphql/graphql-http/commit/050fdfe88d007b9b2b0abe697af3311f1dc101ad))

## [1.7.1](https://github.com/graphql/graphql-http/compare/v1.7.0...v1.7.1) (2022-11-15)


### Bug Fixes

* **audits/server:** A server MAY support GET requests ([#18](https://github.com/graphql/graphql-http/issues/18)) ([9c5e8d2](https://github.com/graphql/graphql-http/commit/9c5e8d21f8d6040edf21c04f03fee78cf0bc7994))
* **audits/server:** Status code for mutations through GET should be between 400 and 499 ([#19](https://github.com/graphql/graphql-http/issues/19)) ([1021494](https://github.com/graphql/graphql-http/commit/1021494a17e2fb1b180625bed156d02c289f9c6b))

# [1.7.0](https://github.com/graphql/graphql-http/compare/v1.6.1...v1.7.0) (2022-11-07)


### Bug Fixes

* **audits/server:** Server may accept other content-type encodings ([42c26f7](https://github.com/graphql/graphql-http/commit/42c26f75a8cc4d1c6141be9f8dbfb796803d1351))


### Features

* **handler:** Headers can be native to fetch ([d459991](https://github.com/graphql/graphql-http/commit/d459991e546186661c39d6b52382b4419d5e8da2))
* **handler:** Supply context to schema option and improve typings ([01c45d8](https://github.com/graphql/graphql-http/commit/01c45d8013d9c0fa8e43009dd816ae5e4c47f5b5))
* **use:** Built-in handlers for some environments and frameworks ([#13](https://github.com/graphql/graphql-http/issues/13)) ([750e600](https://github.com/graphql/graphql-http/commit/750e600d5061ca8b1c3734e0192c055827aa3da4))

## [1.6.1](https://github.com/enisdenjo/graphql-http/compare/v1.6.0...v1.6.1) (2022-09-12)


### Bug Fixes

* **server:** Accepting application/json SHOULD use status code 200 ([9622ea0](https://github.com/enisdenjo/graphql-http/commit/9622ea0bd6b082d6927ab3fe47f5782a4a62c41c))
* **server:** Adjust audits following the spec ([2b21b08](https://github.com/enisdenjo/graphql-http/commit/2b21b08beb2714c14fac919b2742132b8b295c85))
* **server:** Audits requires 4xx shouldnt consider 5xx ([59c51fa](https://github.com/enisdenjo/graphql-http/commit/59c51fad789dafb755d4b2cb2cff0ec40350841c))
* **server:** Audits respect legacy watershed ([050c7ba](https://github.com/enisdenjo/graphql-http/commit/050c7ba1318c732e31806864231df47f171d706b))
* **server:** Audits safely handle unparsable JSON in response body ([f8098b6](https://github.com/enisdenjo/graphql-http/commit/f8098b62ad970fddb93257fdf5d8b6bef395723f))

# [1.6.0](https://github.com/enisdenjo/graphql-http/compare/v1.5.0...v1.6.0) (2022-09-01)


### Features

* **server:** Data entry audits when accepting application/graphql-response+json ([fe6f60d](https://github.com/enisdenjo/graphql-http/commit/fe6f60d3cc866cd4f17fcc40ba0d293950be0a6d))

# [1.5.0](https://github.com/enisdenjo/graphql-http/compare/v1.4.0...v1.5.0) (2022-08-30)


### Features

* **server:** Audits and test function ([#4](https://github.com/enisdenjo/graphql-http/issues/4)) ([431e513](https://github.com/enisdenjo/graphql-http/commit/431e51302c1fb63e3546111469f2cb9a94132465))

# [1.4.0](https://github.com/enisdenjo/graphql-http/compare/v1.3.0...v1.4.0) (2022-08-16)


### Bug Fixes

* **handler:** JSON body must be an object ([f500fa7](https://github.com/enisdenjo/graphql-http/commit/f500fa70af442316732ddd0668d742a76b5fd4bb))


### Features

* **handler:** Request's `body` field may be a parser function ([268a4bf](https://github.com/enisdenjo/graphql-http/commit/268a4bf5dd4fd15191f40d3aa27ca1d71593a74d))

# [1.3.0](https://github.com/enisdenjo/graphql-http/compare/v1.2.0...v1.3.0) (2022-08-16)


### Features

* Change GraphQL acceptable media type `application/graphql+json` to `application/graphql-response+json` ([d86318a](https://github.com/enisdenjo/graphql-http/commit/d86318a7bc421ea5711200a61a50dc53db384eab))

# [1.2.0](https://github.com/enisdenjo/graphql-http/compare/v1.1.0...v1.2.0) (2022-08-12)


### Bug Fixes

* **handler:** `onSubscribe` can return readonly `GraphQLError`s ([5ce6841](https://github.com/enisdenjo/graphql-http/commit/5ce68417493ae6e9c88c024dab496aca1962423c))
* **handler:** Allow empty query string parameter (necessary for persisted operations) ([4eed1d5](https://github.com/enisdenjo/graphql-http/commit/4eed1d50c0d88d92dd8721cb8ed61ef426c53857))
* **handler:** Don't validate if `onSubscribe` returns execution arguments ([17c8007](https://github.com/enisdenjo/graphql-http/commit/17c8007bddc72a020d6daecfb8863a66bb91c65f))
* **handler:** Respond with error if GraphQL execution result is iterable ([d1ffdf7](https://github.com/enisdenjo/graphql-http/commit/d1ffdf7b1e538a28c27f8b8775f49019edd9247d))


### Features

* **handler:** `onSubscribe` can return an `ExecutionResult` for immediate result response ([0dcaf89](https://github.com/enisdenjo/graphql-http/commit/0dcaf89f3ffe86f5b471251eaf8959b350d11a5b))
* **handler:** Expose `getAcceptableMediaType` and `makeResponse` for increased modularity ([ae8ea29](https://github.com/enisdenjo/graphql-http/commit/ae8ea295b8e9a04bd4d146897f2594da79bfa293))
* **handler:** Request may contain a context value ([3a593f8](https://github.com/enisdenjo/graphql-http/commit/3a593f8184d11688b5c5e3f8d9b1624c27a667e7))


### Performance Improvements

* **handler:** Detect non-string query parameter before parsing ([4bc71ee](https://github.com/enisdenjo/graphql-http/commit/4bc71eec1c7f82f35a9b7173aa6e59fc0f2d5031))

# [1.1.0](https://github.com/enisdenjo/graphql-http/compare/v1.0.0...v1.1.0) (2022-08-05)


### Bug Fixes

* `isResponse` correctly asserts even if body is null ([102de6d](https://github.com/enisdenjo/graphql-http/commit/102de6d4023b35dc133c0cca99b92dfee36f9ebe))
* Different types for request and response headers ([9e91141](https://github.com/enisdenjo/graphql-http/commit/9e911414084f34d57b62527eeaede9042d27caec))
* **handler:** `context` option can return a response ([86c28d1](https://github.com/enisdenjo/graphql-http/commit/86c28d1bc40dc06bf6fbb3e71c7440968c4c2c17))
* **handler:** Match status text with status code ([f07454d](https://github.com/enisdenjo/graphql-http/commit/f07454d3a367fd62bd220f9810c1a4cc4ee6e439))
* **handler:** More details about parse error ([3306cae](https://github.com/enisdenjo/graphql-http/commit/3306caef07ac7d3a23deabae457b77051ae23636))


### Features

* **client:** `url` option function with request params as argument ([99d9086](https://github.com/enisdenjo/graphql-http/commit/99d90866bddb074587ae4a2bfe5a55c152f5014a))
* **handler:** `onSubscribe` option can return an array of GraphQL errors ([ebd91ad](https://github.com/enisdenjo/graphql-http/commit/ebd91ad9e178a1d3dca26c512e339502f8519381))
* **handler:** Custom GraphQL `getOperationAST` option ([f4a2aab](https://github.com/enisdenjo/graphql-http/commit/f4a2aab9e85300fe4a6fddab69a6b73d256e9cf5))
* **handler:** Custom GraphQL `parse` option ([6ef4c57](https://github.com/enisdenjo/graphql-http/commit/6ef4c572d52024d0b45303a2fd97e2da745b711d))

# 1.0.0 (2022-08-04)


### Features

* Implement client ([#3](https://github.com/enisdenjo/graphql-http/issues/3)) ([c1b4c79](https://github.com/enisdenjo/graphql-http/commit/c1b4c798c0d869085d9c6b0a2119ce807c00471b))
* Implement server handler ([#2](https://github.com/enisdenjo/graphql-http/issues/2)) ([99b888b](https://github.com/enisdenjo/graphql-http/commit/99b888b9ff0194f26fa1e7b056ed28feda88d29c))
