# collections

The canonical collections machine for the personal digital ecosystem.

**collections** manages curated groups of related knowledge objects, media, documents, projects, references, and future ecosystem assets. It creates meaningful, reusable, hierarchical collections by referencing existing objects — never duplicating them.

## What collections is

- A **reference-based curation layer** for grouping related objects across kingdoms
- A **hierarchical organizer** with folders, nested structure, and collection-to-collection links
- A **lifecycle manager** tracking draft → active → published → archived → deprecated states
- A **health and reporting engine** for assessing collection quality and completeness
- A **local-first TypeScript library** with no UI and no server

## What collections is not

| System | Role | collections difference |
|--------|------|------------------------|
| **library** | Owns and stores objects | collections only references library objects |
| **taxonomy** | Classifies and categorizes | collections groups by intent, not taxonomy rules |
| **indexing** | Builds searchable indexes | collections does not perform search |
| **discovery** | Surfaces relevant content | collections curates; discovery finds |
| **archive** | Preserves historical records | collections tracks status, not history |
| **CMS** | Manages content creation | collections organizes existing content |
| **storage** | Persists binary data | collections holds references only |

collections is **not** a library, storage system, search engine, archive, CMS, or AI assistant.

## Relationship to the ecosystem

### Consumes

- **identity** — object and entity identifiers
- **contracts** — shared type definitions
- **knowledge** — knowledge objects
- **library** — stored documents and media
- **taxonomy** — classification context (read-only)
- **citations** — reference metadata

### Produces

- `Collection` — a curated group of references
- `CollectionItem` — a reference to an external object
- `CollectionFolder` — hierarchical organization within a collection
- `CollectionRelationship` — links between collections
- `CollectionReport` — summary and statistics
- `CollectionHealth` — quality assessment

### Future integrations

research, encyclopedia, publishing, curriculum, discovery, knowledge-graph, media, workbench

## Installation

```bash
npm install
```

## Example usage

```typescript
import {
  createCollection,
  addItem,
  createFolder,
  moveItem,
  linkCollections,
  generateCollectionReport,
  calculateCollectionHealth,
  validateCollection,
} from 'collections';

// Create a research collection
let collection = createCollection({
  name: 'Quantum Computing Papers',
  type: 'Research',
  description: 'Curated papers on quantum error correction',
});

// Organize with folders
collection = createFolder(collection, { name: 'Foundational' });
collection = createFolder(collection, { name: 'Recent Work' });

const foundationalId = collection.folders[0].id;

// Add references to existing knowledge objects (never duplicated)
collection = addItem(collection, {
  objectRef: { source: 'knowledge', id: 'paper-shor-1994' },
  folderId: foundationalId,
});

collection = addItem(collection, {
  objectRef: { source: 'library', id: 'pdf-surface-code-2012' },
  folderId: foundationalId,
});

collection = addItem(collection, {
  objectRef: { source: 'knowledge', id: 'paper-topological-2023' },
  folderId: collection.folders[1].id,
});

// Link to a related project collection
const projectCollection = createCollection({
  name: 'QEC Simulator Project',
  type: 'Projects',
});

collection = linkCollections(collection, {
  targetCollectionId: projectCollection.id,
  relationshipType: 'related_to',
});

// Assess and report
const health = calculateCollectionHealth(collection);
const report = generateCollectionReport(collection);
const validation = validateCollection(collection);

console.log(report.itemCount);       // 3
console.log(health.status);          // 'healthy' | 'warning' | 'critical'
console.log(validation.valid);         // true
```

## Collection types

Research, Projects, Books, Media, Images, Videos, Audio, Documents, References, Learning, Engineering, Business, Personal, Custom

## Collection status lifecycle

```
draft → active → published → archived → deprecated
```

## Core rules

1. Collections **reference** existing objects — they never duplicate them
2. Objects may belong to **multiple collections** simultaneously
3. Collections may contain **nested folders**
4. Collections may **reference other collections**
5. Collections are **never the source of truth** for stored content

## API

| Function | Purpose |
|----------|---------|
| `createCollection()` | Create a new collection |
| `addItem()` | Add a reference to an external object |
| `removeItem()` | Remove an item reference |
| `moveItem()` | Move an item between folders |
| `createFolder()` | Create a folder within a collection |
| `linkCollections()` | Link two collections with a relationship |
| `generateCollectionReport()` | Generate a summary report |
| `calculateCollectionHealth()` | Assess collection quality |
| `validateCollection()` | Validate structural integrity |

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## Documentation

- [Collection Model](docs/COLLECTION_MODEL.md)
- [Collection Types](docs/COLLECTION_TYPES.md)
- [Hierarchy](docs/HIERARCHY.md)
- [Relationships](docs/RELATIONSHIPS.md)
- [Sharing](docs/SHARING.md)
- [Health Model](docs/HEALTH_MODEL.md)
- [Non-Goals](docs/NON_GOALS.md)
- [Decisions](docs/DECISIONS.md)

## Current limitations

- **No persistence** — collections exist in memory; persistence is delegated to consuming systems
- **No network layer** — local-first library only, no server or sync
- **No search** — use discovery or indexing systems for search
- **No access control** — sharing model is defined but not enforced
- **No UI** — programmatic API only
- **No validation of external object existence** — references are not resolved against knowledge or library at runtime
- **Immutable updates** — all mutation functions return new collection objects

## License

MIT
