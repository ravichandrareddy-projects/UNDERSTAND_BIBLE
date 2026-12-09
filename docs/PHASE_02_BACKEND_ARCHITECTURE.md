# Understand Bible · Phase 2 backend architecture

Owner review · 24 November 2026 · design against repository revision `1d3bd0e` and the local OC-05 review packet

**Keep Fastify and PostgreSQL 17 as the application and data boundaries.** Evaluate Supabase Auth, managed PostgreSQL and private object storage together on a disposable synthetic deployment only after approval. Continue day-to-day development on the existing local stack. This preserves the SQL rights gates and the edition-specific reader contract while giving the team a way to reduce account and backup operations. The five staging editions already exercise two canons, three languages and real numbering exceptions. [Provider comparison](SUPABASE_EVALUATION.md) · [Edition eligibility](BIBLE_EDITION_LICENSING_CATALOGUE.md)

## What exists at this checkpoint

| Inspected surface | Implemented | Consequence |
| --- | --- | --- |
| pnpm/Turbo monorepo and Compose | Next.js client, Fastify app, SQL/Python migration runner, TypeScript reader queries, PostgreSQL with vector and pg_trgm, Redis and MinIO | Keep Fastify as the only public application service. Measure a real cache need before adding Redis to a deployed read path. |
| SQL 001–004 | content, study, userdata, reader and private staging schemas. Edition/action permissions, evidence, notices, versioned native books and security-barrier reader views. One current published checksum per edition. Hash-partitioned production verses. | Public reads require publication and fixed host/display checks, credit and evidence. Inspect effective roles on any managed database. An empty catalogue is valid. |
| SQL 005 and OC-05 | Private TVTMS authority, evidence-bound candidates, overrides, review events and revocation. Pair resolver is a private tool. | The existing audit reports zero verified pairs. Keep linked navigation disabled until a pair and range has reviewed mappings. |
| Public and private APIs | Fastify and OpenAPI implement only GET /health. Typed SQL helpers cover translations, catalogues and bounded verse rows. Reading position has forced RLS and one row per user, with no sync grant or authenticated policy. | Chapter envelopes, published annotation projections, identity, sync and study endpoints still need implementation. Study source manifests do not constitute public study tables. |

While D-001 is undecided, migration 003 also requires a verified commercial grant on the public translations view. Keep that condition in catalogue, chapter and other derived public paths. The owner has made no commitment to a commercial business model.

[Migration SQL](../packages/db/migrations) · [Reader queries](../packages/db/reader.ts) · [Public contract](../packages/contracts/openapi.yaml) · [Local services](../infra/docker-compose.yml) · [OC-05 audit](OC-05_REVIEW_PILOT.md)

## Data model and access

| Domain | Current foundation and proposed additions | Identity and access |
| --- | --- | --- |
| Bible content | Preserve edition, language, licensor, source ID, licence, evidence and attribution. Add append-only grant revisions with actions, territorial/temporal scope, asset type, permitted processors, expiry and revocation. A content version points to an unchanged archive, file manifest, parser build and parsed ledger. Version books own their chapter labels and source order. Publish verse and ordered annotation projections together. | Source address = edition + archive SHA-256 + native book + chapter label + verse label. Ordinal identifies a row within a chapter for paging. Store standard-key members and reviewed pair/range mapping revision separately. Internal workers get operation-specific roles. Public reads use reader views. |
| Canon | Preserve tradition and ordered canon membership independently of translation language. Model source books, reviewed profile names, membership/appendix, order and localization fallback. Separate Protestant, Catholic, Greek Orthodox and Slavonic Orthodox profiles. | A Catholic profile may show Tobit as unavailable in Telugu IRV while DRA has a native target. Metadata-only Orthodox profiles stay unavailable until reviewed. Integrated Esther/Daniel additions retain native structure. |
| Private account | Proposed profile keyed by internal user UUID and unique (identity issuer, subject). Settings carry UI locale, primary edition, nullable secondary edition and nullable canon. Per-edition resume anchors, active position, bookmarks, notes, highlights, plan enrolments, portion completions, optional history, time zone, notification channels and quiet hours have explicit owners. | Every private table has user_id, forced RLS, owner-scoped indexes and policies for read/write with ownership checks. Composite owner/object keys prevent an event being attached to another user's plan. Store source references, ordinarily without Scripture copies. Encrypt note bodies under separately managed keys. Token and key material stay outside logs. |
| Study | Proposed source/dataset revision, cited assertions, people/aliases, mentions, typed relationships, places/alternative identifications, events, event datings, chronology and chapter links. Store evidence locator, source licence, confidence, reviewer and date per assertion. | Distinguish parent, ancestor, spouse, legal/adoptive, sibling, succession and dynasty. Account ID distinguishes Matthew 1 from Luke 3. Unknown parents and coordinates remain null. Keep historical evidence, inferred geography, date hypotheses and attributed theological views distinct. Publish reviewed subsets only with dataset and passage grants. |

Use immutable public edition IDs for preferences. Pin each saved passage to the version it was read in. If a release or licence changes, preserve the private reference and offer selection or a reviewed transfer. Re-evaluate permission on every content-bearing read, including saved-item exports. Region, user choice and interface language are independent. [Data architecture](BIBLE_DATA_ARCHITECTURE.md) · [Genealogy and timeline plan](GENEALOGY_AND_TIMELINE_PLAN.md) · [Registry](../data/rights/edition_rights.json)

## Onboarding, comparison and sync

1. On first use, choose UI locale. Read a catalogue filtered to currently available editions and show language, edition, coverage, canon and credit. Select a primary edition, optional secondary, then optional tradition. If a chosen canon contains books outside the edition, show their availability. Switching the locale changes UI labels only.
2. Save a versioned local settings record immediately. No sign-in is needed. With the current empty public catalogue, show edition unavailability. Once published, an English WEB primary and Telugu IRV secondary would be valid independent selections when their respective display conditions hold. KJV stays unavailable.
3. Open the primary edition's last valid source position or its first available native chapter. Fetch its first batch. Fetch the secondary only when its panel opens. Changing one panel preserves the other selection. Restore the target edition's own position, then consider a reviewed mapped position. For an absent or unaligned target, prompt for independent navigation.
4. After sign-in, fetch server settings and revision. Offer to import local choices into an empty account. On an existing account, preserve server choices and offer an explicit per-field choice for competing values. Revalidate edition availability, consent and legacy version/label resolution. Apply once with a device mutation UUID and expected server revision. Keep unsynced local records until acknowledged.
5. Store a monotonically increasing revision and server time with accepted writes. Conditional writes reject concurrent changes and return the current revision. Preserve disjoint pending edits and ask about competing edits to the same field. GET on another authenticated device returns the saved choices. Keep user-scoped caches isolated on shared devices. Sign-out clears account material and queued account writes from the anonymous context.
6. For marks and positions, bind a range to exact native endpoints. Only reviewed mappings support cross-translation highlights. Explicit user edits create saved marks. Per-item revisions, deletion tombstones and idempotency keys prevent replay and resurrection. For a legacy numeric position or 0–100 percentage, convert only with positively identified edition/version and label. A device clock never wins a conflict by itself.

Changing from one global position to per-edition positions needs a migration preserving the existing active row. Test two accounts sharing a browser, two devices editing one account, interrupted anonymous import and an edition revoked between selection and save. [Reader wire types](../packages/contracts/reader.ts) · [Frontend acknowledgement](ANTIGRAVITY_CONTRACT_ACKNOWLEDGEMENT.md)

## Proposed HTTP surface and contract disposition

Browser names below use /api/v1; service names use /v1. One transport adapter delegates to the same service operation and authorization path. Existing TypeScript definitions cover Translation, BookCatalogue, ChapterBatch and ReadingPositionResponse. Before exposing another operation, define its OpenAPI 3.1 request, success and error schemas, generate/check TypeScript types, and validate requests and serialized responses in Fastify. This table is an implementation proposal. The public specification remains health-only. [UI handoff](UI_TO_CODEX_API_CONTRACTS.md) · [Reader proposal](../packages/contracts/reader-proposal.md) · [13-resource disposition](API_CONTRACT_REVIEW.md) · [UI checklist](ANTIGRAVITY_CHECKLIST.md)

| Browser method and resource | Service operation and schema requirements | Authorization and acceptance fixture |
| --- | --- | --- |
| GET /editions | /editions, optional language/canon. List Translation with licence terms, conditions, evidence, verified display action, version and attribution. Add capabilities as action-scoped fields. | Published views only. An empty list succeeds. Keep private rights decisions in an internal reviewer interface. |
| GET /bible/books | /canons/{id}/books requires edition/version. Return ordered BookCatalogue, sourceOrder, available, nullable counts, local name and its language. | 73 DRA books, 66 IRV books, missing Tobit and metadata-only Orthodox profile. |
| GET /bible/text | /editions/{id}/chapters/{book}.{chapter}. ChapterBatch includes native string labels, ordinals, anchored notes/headings, nextFrom and edition credit. Default 4, explicit 1–100 including browser preference 5. | Host + display. Reject mismatched cursor. Preserve a bridge as one row. No implicit demo fallback. |
| GET /parallel (addition) | /parallel with both edition versions, source anchor, bounded range and mapping revision. Return ordered source groups and states for aligned, unaligned, absent or disputed. | Both sides must be readable. Require reviewed complete memberships for linked rows. Either-side revocation invalidates composed output. |
| GET/PUT /user/position | /me/position. ReadingPositionResponse, source address, scrollFraction in [0,1], optional on first write, server time and revision in ETag. | 204 on first GET. Check owner and label. Require authenticated sync; conflicting device writes cannot overwrite silently. |
| GET/PATCH /user/preferences (addition) | /me/settings. Read/patch any of uiLocale, primaryEdition, secondaryEdition, canonId. Distinguish omitted field from explicit null. If-Match or create precondition and mutation ID. | Derive owner from auth. Require authorized selectable editions on new selection. Preserve language on edition-only edits. |
| GET/POST /user/annotations, PATCH/DELETE /user/annotations/{id} | Dispatch to /me/bookmarks, /me/notes or /me/highlights by a closed kind enum. Cursor list, owner ID derived server-side, bounded note, palette enum, source-range order, per-item revision and tombstone. | Reject other users' IDs and guessed anchors. Encrypted notes and responses are private, no-store. |
| POST /user/progress/log | /me/plans/{id}/progress, local date, IANA zone, portion, explicit completion, mutation ID. GET /me/plans/{id}/progress returns interval, completed and eligible portions. | Check owned enrolment, replay once. Account for timezone changes, DST and custom plans. Focus observations never complete portions. |
| POST /search/query | /search, accept structured bounded query in POST body to keep terms out of URL logs, edition/version, locale, mode, bounded cursor. Match type, score, source address, authorized snippet, Unicode offset convention. | Reference parser first, lexical with index + retrieval, semantic with separate embed grant. Recheck display for snippets; do not return hints about blocked results. |
| GET /genealogy/chapter, /genealogy/person/{id}, /genealogy/tree | /people?chapter=, /people/{id}, /people/{id}/graph. Root/account filters, bounded depth and nodes, typed directed edges, citations, confidence, dataset credit and truncation. | Review evidence and publication permission. Return two distinct lineage accounts and ambiguous names as distinct people. |
| GET /geography/chapter, /geography/routes | /places?chapter=, /routes. Versioned candidates, nullable coordinates, uncertainty, reviewed waypoints, citations and dataset credit. | Competing identifications survive. A sequence of mentions alone cannot establish a travel route. |
| GET /timeline (addition) | /timeline with chronology, period/chapter, bounded cursor. Return event, range, era, approximate flag, alternative datings, sources. | Distinguish undated event from a dated hypothesis. Scope quotations per source edition. |
| GET /understand/chapter | /explanations/{book}.{chapter}?depth=&lang= plus edition/version. Return reviewed artifact revision, labelled claims, references, sources, reviewer state and credit. | Validate citations at publication and read. Missing or revoked dependencies remove the affected output. Serve reviewed batch artifacts; public GET starts no model job. |

Use strict JSON schemas with required fields, bounded arrays/strings, allowed locales, checksum shape, opaque string verse/chapter labels and unknown-property rejection. Use 400 for malformed input, 401 for missing/invalid identity, indistinguishable 404 for unavailable or unowned content, 409 for stale continuations and 412 for failed If-Match. A service outage is recoverable in the reader. Store no private responses in shared caches. Test the adapter against the same golden requests as the Fastify handler. A UI feature advances from fixture to integration only after contract, rights and end-to-end checks. [Approval sequence and estimates](PHASE_02_IMPLEMENTATION_ROADMAP.md)

### Proposed wire examples for contract review

Reuse the current Translation and ReadingPosition types. The following proposed shapes describe the three decisions where a boolean would lose information. A stamp references an immutable edition/version. A receipt supplies versioned rights and attribution alongside any content-bearing response.

```ts
type EditionStamp = Pick<Translation, 'id' | 'version'>;
type Anchor = Omit<ReadingPosition, 'updatedAt' | 'scrollFraction'>;
type Preferences = {
  uiLocale: string;
  primaryEdition: string;
  secondaryEdition: string | null;
  canonId: string | null;
};
type PreferencePatch = {
  mutationId: string;
  changes: Partial<Preferences>;
};
type PairGroup =
  | { state: 'aligned'; left: Anchor[]; right: Anchor[]; mappingRevision: string }
  | { state: 'unaligned' | 'disputed'; source: Anchor; target: EditionStamp }
  | { state: 'absent'; source: Anchor; target: EditionStamp; evidenceId: string };
type ClaimKind = 'scripture_reference' | 'historical_evidence' |
  'attributed_interpretation' | 'disputed';
type ExplanationClaim = {
  kind: ClaimKind;
  explanation: string;
  evidenceIds: string[];
  quotationAnchors: Anchor[];
  attributedView?: string;
};
```

For PATCH /api/v1/user/preferences, an authenticated request can send `{"mutationId":"7a65a672-4c6d-41c7-98e2-ceb2775ba88a","changes":{"uiLocale":"te","secondaryEdition":null}}` with the current If-Match ETag. This selects a Telugu interface and closes comparison while preserving the primary edition. Require at least one allowed change, reject null primary or unknown locale, and scope mutation replay to the authenticated user and original request digest. An identical replay returns the original result. A reused ID with different input conflicts. Apply a successful write and its deduplication receipt in one transaction.

For parallel groups, require nonempty ordered arrays on both aligned sides and active reviewed membership for every element. Missing evidence yields unaligned. For explanation claims, require at least one scoped evidence ID, require an attributed view for theological interpretation and render quoted text only through valid quotation anchors. Validate these semantic rules in service tests in addition to JSON type validation. Include a disabled-language preference, an empty published catalogue, a replay after a lost HTTP response, and a policy revocation between retrieval and rendering in the contract fixtures.
