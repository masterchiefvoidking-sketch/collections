# Sharing

collections defines the model for sharing collections across the ecosystem. Enforcement is delegated to consuming systems.

## Shareable states

Only collections in `published` status are intended for sharing. Other statuses imply different access expectations:

| Status | Sharing intent |
|--------|----------------|
| `draft` | Private, work in progress |
| `active` | May be shared within a team |
| `published` | Intended for broad sharing |
| `archived` | Read-only sharing for reference |
| `deprecated` | Share only to indicate supersession |

## What is shared

When a collection is shared, the following is transmitted:

- Collection metadata (name, description, type, status)
- Item references (`ObjectRef` pointers, not object content)
- Folder structure
- Collection relationships (as references to other collection IDs)
- Health and report snapshots (optional)

Object content is **never** included. Recipients resolve references through their own knowledge and library systems.

## Reference portability

For sharing to work across systems, `ObjectRef` must be resolvable:

```typescript
interface ObjectRef {
  source: 'knowledge' | 'library' | 'media' | 'identity' | 'taxonomy' | 'citations' | 'custom';
  id: string;
  uri?: string;  // cross-system resolution
}
```

The optional `uri` field enables resolution when the recipient uses different identifier schemes.

## Collection relationships in sharing

When sharing a collection that links to other collections:

- Relationship metadata is included
- Target collections are referenced by ID only
- Recipients must independently resolve or request target collections
- Missing target collections produce health warnings, not errors

## Permissions model (future)

collections does not enforce permissions. The intended model for consuming systems:

| Permission | Capability |
|------------|------------|
| `view` | See collection structure and item references |
| `contribute` | Add/remove items and folders |
| `edit` | Modify metadata, status, relationships |
| `admin` | Full control including deletion |

## Sync considerations

For local-first sharing:

1. Export collection as a serializable snapshot
2. Transmit snapshot to recipient
3. Recipient imports and resolves references locally
4. Conflicts resolved by `updatedAt` timestamps

Detailed sync protocol is a future concern for the workbench integration.

## Current limitations

- No export/import functions (consuming systems handle serialization)
- No permission enforcement
- No conflict resolution
- No real-time sync
