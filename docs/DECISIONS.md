# Decisions

Architecture and design decisions for the collections knowledge machine.

## D-001: Reference-based, never duplicate

**Decision:** Collections hold references (`ObjectRef`) to external objects, never copies of content.

**Rationale:** A single source of truth prevents drift. The library and knowledge systems own content; collections own grouping intent.

## D-002: Immutable mutation pattern

**Decision:** All mutation functions return new `Collection` objects.

**Rationale:** Predictable state management, easy undo/redo in consuming systems, no hidden side effects. Aligns with local-first principles.

## D-003: No persistence in core

**Decision:** collections operates entirely in memory. No database, no file I/O.

**Rationale:** Persistence strategy varies by consuming system (workbench, research, etc.). The core library stays focused on collection logic.

## D-004: Flat items array with folder references

**Decision:** Items are stored in a flat array on the collection, with optional `folderId` for placement.

**Rationale:** Simpler than nested item trees. Folder hierarchy is managed separately. Enables efficient iteration and filtering.

## D-005: Dedup on add, not on move

**Decision:** `addItem()` silently deduplicates identical references in the same folder context. `moveItem()` does not check for duplicates at the destination.

**Rationale:** Adding the same object twice is almost always accidental. Moving may intentionally place an object that already exists elsewhere in the collection.

## D-006: Health is advisory, validation is structural

**Decision:** Health scoring warns about quality issues. Validation enforces structural integrity.

**Rationale:** A published empty collection is poor practice (health warning) but structurally valid. An item referencing a missing folder is structurally broken (validation error).

## D-007: Relationship deduplication by target + type

**Decision:** Identical relationships (same target, same type) are deduplicated on creation.

**Rationale:** Prevents accidental duplicate links. Different types to the same target are meaningful and allowed.

## D-008: Self-link prevention at API level

**Decision:** `linkCollections()` throws if target is self. Validation also catches manually constructed self-references.

**Rationale:** Defense in depth. Self-references are never meaningful in collection relationships.

## D-009: TypeScript with strict mode

**Decision:** TypeScript 5.x with `strict: true`, ESM modules, Node 20+ target.

**Rationale:** Type safety for a library consumed by multiple ecosystem projects. ESM is the modern Node default.

## D-010: No runtime dependencies

**Decision:** Zero production dependencies. Only dev dependencies for build, test, and lint.

**Rationale:** Minimal footprint for a core ecosystem library. No dependency supply chain risk in production.

## D-011: Collection types as string unions

**Decision:** Collection types are a TypeScript string union, not an enum or registry.

**Rationale:** Simple, extensible via `Custom` type. No runtime type registration needed for v0.1.

## D-012: ISO 8601 timestamps

**Decision:** All timestamps are ISO 8601 strings (`new Date().toISOString()`).

**Rationale:** Human-readable, timezone-aware, universally parseable. No custom date types.

## D-013: Open metadata fields

**Decision:** `metadata` on collections, items, and relationships is `Record<string, unknown>`.

**Rationale:** Ecosystem-specific extensions without modifying core types. Consuming systems define their own metadata schemas.

## D-014: Folder depth warning at 5

**Decision:** Health check warns when folder nesting exceeds 5 levels.

**Rationale:** Deep nesting degrades usability. The limit is advisory, not enforced, to avoid blocking legitimate edge cases.

## D-015: Vitest for testing

**Decision:** Vitest as the test runner with native ESM support.

**Rationale:** Fast, TypeScript-native, consistent with ecosystem tooling choices.
