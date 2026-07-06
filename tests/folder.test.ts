import { describe, it, expect } from 'vitest';
import { createCollection } from '../src/collection.js';
import { addItem } from '../src/item.js';
import {
  createFolder,
  getChildFolders,
  getFolderDepth,
  getMaxFolderDepth,
  getFolderPath,
  removeFolder,
  moveFolder,
} from '../src/folder.js';

describe('createFolder', () => {
  it('creates a root-level folder', () => {
    const collection = createCollection({ name: 'Folders', type: 'Projects' });
    const updated = createFolder(collection, { name: 'Planning' });

    expect(updated.folders).toHaveLength(1);
    expect(updated.folders[0].name).toBe('Planning');
    expect(updated.folders[0].parentFolderId).toBeUndefined();
    expect(updated.folders[0].position).toBe(0);
  });

  it('creates nested folders', () => {
    let collection = createCollection({ name: 'Nested', type: 'Engineering' });
    collection = createFolder(collection, { name: 'Backend' });
    const parentId = collection.folders[0].id;

    collection = createFolder(collection, {
      name: 'API',
      parentFolderId: parentId,
    });

    expect(collection.folders).toHaveLength(2);
    expect(collection.folders[1].parentFolderId).toBe(parentId);
  });

  it('throws when parent folder does not exist', () => {
    const collection = createCollection({ name: 'Bad Parent', type: 'Personal' });

    expect(() =>
      createFolder(collection, { name: 'Orphan', parentFolderId: 'missing' }),
    ).toThrow('Folder not found');
  });
});

describe('folder hierarchy', () => {
  it('builds multi-level hierarchy', () => {
    let collection = createCollection({ name: 'Deep', type: 'Learning' });
    collection = createFolder(collection, { name: 'Course' });
    const courseId = collection.folders[0].id;

    collection = createFolder(collection, { name: 'Module 1', parentFolderId: courseId });
    const moduleId = collection.folders[1].id;

    collection = createFolder(collection, { name: 'Lesson 1', parentFolderId: moduleId });

    expect(getMaxFolderDepth(collection)).toBe(2);
    expect(getFolderDepth(collection, collection.folders[2].id)).toBe(2);
  });

  it('returns child folders for a parent', () => {
    let collection = createCollection({ name: 'Children', type: 'Books' });
    collection = createFolder(collection, { name: 'Root' });
    const rootId = collection.folders[0].id;

    collection = createFolder(collection, { name: 'Child A', parentFolderId: rootId });
    collection = createFolder(collection, { name: 'Child B', parentFolderId: rootId });
    collection = createFolder(collection, { name: 'Other Root' });

    const children = getChildFolders(collection, rootId);
    expect(children).toHaveLength(2);
    expect(children.map((f) => f.name)).toEqual(['Child A', 'Child B']);
  });

  it('returns folder path from root to target', () => {
    let collection = createCollection({ name: 'Path', type: 'Research' });
    collection = createFolder(collection, { name: 'A' });
    const aId = collection.folders[0].id;
    collection = createFolder(collection, { name: 'B', parentFolderId: aId });
    const bId = collection.folders[1].id;
    collection = createFolder(collection, { name: 'C', parentFolderId: bId });

    const path = getFolderPath(collection, collection.folders[2].id);
    expect(path.map((f) => f.name)).toEqual(['A', 'B', 'C']);
  });
});

describe('moveFolder', () => {
  it('moves a folder to a new parent', () => {
    let collection = createCollection({ name: 'Move Folder', type: 'Projects' });
    collection = createFolder(collection, { name: 'A' });
    collection = createFolder(collection, { name: 'B' });
    collection = createFolder(collection, { name: 'C', parentFolderId: collection.folders[0].id });

    const cId = collection.folders[2].id;
    const bId = collection.folders[1].id;

    collection = moveFolder(collection, cId, bId);
    expect(collection.folders[2].parentFolderId).toBe(bId);
  });

  it('prevents circular hierarchy', () => {
    let collection = createCollection({ name: 'Cycle', type: 'Projects' });
    collection = createFolder(collection, { name: 'A' });
    const aId = collection.folders[0].id;
    collection = createFolder(collection, { name: 'B', parentFolderId: aId });
    const bId = collection.folders[1].id;

    expect(() => moveFolder(collection, aId, bId)).toThrow('circular hierarchy');
  });
});

describe('removeFolder', () => {
  it('removes an empty folder', () => {
    let collection = createCollection({ name: 'Remove', type: 'Media' });
    collection = createFolder(collection, { name: 'Temp' });
    const folderId = collection.folders[0].id;

    collection = removeFolder(collection, folderId);
    expect(collection.folders).toHaveLength(0);
  });

  it('throws when folder contains items without cascade', () => {
    let collection = createCollection({ name: 'Has Items', type: 'Media' });
    collection = createFolder(collection, { name: 'Filled' });
    const folderId = collection.folders[0].id;

    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'item-1' },
      folderId,
    });

    expect(() => removeFolder(collection, folderId)).toThrow('contains items');
  });

  it('cascades removal of folder and items', () => {
    let collection = createCollection({ name: 'Cascade', type: 'Media' });
    collection = createFolder(collection, { name: 'To Remove' });
    const folderId = collection.folders[0].id;

    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'item-1' },
      folderId,
    });

    collection = removeFolder(collection, folderId, { cascade: true });
    expect(collection.folders).toHaveLength(0);
    expect(collection.items).toHaveLength(0);
  });
});
