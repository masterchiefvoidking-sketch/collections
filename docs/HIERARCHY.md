# Hierarchy

Collections support nested folder hierarchies for organizing items within a collection.

## Folder structure

```typescript
interface CollectionFolder {
  id: string;
  name: string;
  parentFolderId?: string;
  position: number;
  createdAt: string;
}
```

## Nesting rules

1. Folders without a `parentFolderId` are **root-level** folders
2. Folders with a `parentFolderId` are **nested** under that parent
3. Nesting depth is unlimited but health checks warn beyond depth 5
4. Circular parent references are forbidden and caught by validation

## Item placement

Items are placed in folders via `folderId`:

- `folderId` undefined → item lives at collection root
- `folderId` set → item lives inside that folder

Items within a folder are ordered by `position` (ascending).

## Operations

### Create folder

```typescript
collection = createFolder(collection, {
  name: 'Chapter 3',
  parentFolderId: partTwoFolderId,
});
```

### Move folder

```typescript
collection = moveFolder(collection, folderId, newParentFolderId);
```

Cycle detection prevents a folder from becoming its own ancestor.

### Remove folder

```typescript
// Fails if folder contains items
collection = removeFolder(collection, folderId);

// Removes folder and all contained items
collection = removeFolder(collection, folderId, { cascade: true });
```

Without cascade, items in the removed folder are moved to root.

## Querying hierarchy

```typescript
getChildFolders(collection, parentFolderId)  // direct children
getFolderPath(collection, folderId)          // root → target path
getFolderDepth(collection, folderId)         // depth from root
getMaxFolderDepth(collection)                // deepest nesting in collection
getItemsInFolder(collection, folderId)         // items in folder, sorted
```

## Example hierarchy

```
Collection: "Machine Learning Course"
├── Module 1: Foundations
│   ├── Lesson 1.1: Linear Algebra
│   └── Lesson 1.2: Probability
├── Module 2: Neural Networks
│   ├── Lesson 2.1: Perceptrons
│   └── Lesson 2.2: Backpropagation
└── (root item: Course Syllabus)
```

## Collection-to-collection hierarchy

Folder hierarchy is internal to a single collection. Cross-collection hierarchy uses relationships (`parent_of`, `child_of`, `contains`). See [RELATIONSHIPS.md](RELATIONSHIPS.md).
