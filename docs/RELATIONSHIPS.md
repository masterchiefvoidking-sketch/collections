# Relationships

Collections can reference other collections, enabling cross-collection organization and dependency tracking.

## Structure

```typescript
interface CollectionRelationship {
  id: string;
  targetCollectionId: string;
  relationshipType: RelationshipType;
  createdAt: string;
  metadata: Record<string, unknown>;
}
```

## Relationship types

| Type | Semantics |
|------|-----------|
| `contains` | This collection logically contains the target |
| `references` | This collection references the target |
| `derived_from` | This collection was derived from the target |
| `related_to` | General association, no hierarchy implied |
| `parent_of` | This collection is a parent of the target |
| `child_of` | This collection is a child of the target |

## Rules

1. A collection **cannot link to itself**
2. Duplicate relationships (same target + same type) are deduplicated
3. Multiple relationship types to the same target are allowed
4. Relationships are directional — `parent_of` on A does not imply `child_of` on B
5. Bidirectional relationships must be created explicitly

## Creating relationships

```typescript
collection = linkCollections(collection, {
  targetCollectionId: otherCollection.id,
  relationshipType: 'derived_from',
  metadata: { reason: 'forked for experiment' },
});
```

## Querying relationships

```typescript
getLinkedCollectionIds(collection)                    // all target IDs
getRelationshipsByType(collection, 'contains')      // filtered by type
hasRelationship(collection, targetId, 'references') // boolean check
removeRelationship(collection, relationshipId)      // remove by ID
```

## Use cases

### Project decomposition

A `Projects` collection links to sub-project collections via `contains`:

```
"Platform Rewrite" (contains)
  ├── "API Migration"
  ├── "Frontend Redesign"
  └── "Database Migration"
```

### Research lineage

A literature review collection links to source paper collections via `derived_from`:

```
"QEC Survey 2025" (derived_from)
  ├── "Surface Code Papers"
  └── "Topological QEC Papers"
```

### Cross-domain references

An engineering collection references a research collection via `references`:

```
"Simulator Architecture" (references) → "Quantum Error Correction Papers"
```

## Future: graph traversal

The current API supports direct relationship queries. Future integration with knowledge-graph will enable multi-hop traversal across collection networks.
