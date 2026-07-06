# Non-Goals

Explicit boundaries for the collections knowledge machine. If a capability is listed here, it belongs in another system.

## Not a library

collections does not store, retrieve, or manage object content. The library system owns storage. collections holds `ObjectRef` pointers only.

## Not storage

No file system operations, no blob storage, no binary data handling. All content lives in upstream systems.

## Not search

collections does not index, query, or rank content. Use indexing or discovery systems for search. collections may be a *target* of search (find collections by name or metadata) but does not implement search itself.

## Not archive

collections tracks lifecycle status (`archived`, `deprecated`) but does not preserve historical versions, diffs, or audit trails. The archive system handles temporal history.

## Not taxonomy

collections uses descriptive type labels (`Research`, `Books`, etc.) but does not classify objects by subject, domain, or ontology. Taxonomy provides classification; collections provides curation.

## Not a CMS

No content creation, editing, rendering, or publishing pipeline. collections organizes references to content that exists elsewhere.

## Not an AI assistant

No inference, recommendation, auto-categorization, or natural language processing. collections is a deterministic data structure library.

## Not a server

No HTTP API, no WebSocket, no RPC. This is a local-first TypeScript library consumed by other systems.

## Not a UI

No components, no rendering, no user interface. Programmatic API only.

## Not identity

collections generates its own UUIDs for collections, items, folders, and relationships. It does not manage user identity, authentication, or authorization.

## Not sync

No conflict resolution, no real-time replication, no CRDT. Consuming systems handle persistence and synchronization.

## Not validation of external references

collections does not verify that referenced objects exist in knowledge or library systems. Reference resolution is the responsibility of consuming systems.

## Intentionally excluded (v0.1)

- Persistence layer
- Export/import serialization
- Permission enforcement
- Event system / change notifications
- Batch operations
- Query language
- Template collections
- Collection versioning
