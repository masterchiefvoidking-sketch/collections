# Collection Model

The collection is the root entity of the collections knowledge machine.

## Structure

```typescript
interface Collection {
  id: string;
  name: string;
  description?: string;
  type: CollectionType;
  status: CollectionStatus;
  items: CollectionItem[];
  folders: CollectionFolder[];
  relationships: CollectionRelationship[];
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
```

## Identity

Every collection receives a UUID at creation time. The `id` is immutable and serves as the canonical identifier across the ecosystem.

## Status lifecycle

| Status | Meaning |
|--------|---------|
| `draft` | Work in progress, not ready for use |
| `active` | In use, may still change |
| `published` | Stable, intended for sharing or reference |
| `archived` | No longer active, preserved for reference |
| `deprecated` | Superseded, should not be used for new work |

Default status on creation is `draft`.

## Type

The `type` field categorizes the collection's purpose. See [COLLECTION_TYPES.md](COLLECTION_TYPES.md) for the full list.

## Items

Items are references to external objects. A collection does not store object content — only pointers via `ObjectRef`:

```typescript
interface ObjectRef {
  source: ObjectSource;  // knowledge, library, media, etc.
  id: string;              // identifier in the source system
  uri?: string;            // optional cross-system URI
}
```

## Folders

Folders provide hierarchical organization within a collection. See [HIERARCHY.md](HIERARCHY.md).

## Relationships

Relationships link this collection to other collections. See [RELATIONSHIPS.md](RELATIONSHIPS.md).

## Metadata

The `metadata` field is an open key-value store for ecosystem-specific extensions. collections does not interpret metadata contents.

## Immutability

All mutation functions return a new `Collection` object. The original is never modified. This supports predictable state management in consuming systems.

## Source of truth

collections is never the source of truth for referenced objects. If a knowledge object is deleted from the knowledge system, the collection item reference remains until explicitly removed.
