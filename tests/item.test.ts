import { describe, it, expect } from 'vitest';
import { createCollection } from '../src/collection.js';
import {
  addItem,
  removeItem,
  moveItem,
  getItemsInFolder,
  getItemByRef,
} from '../src/item.js';
import { createFolder } from '../src/folder.js';

const knowledgeRef = (id: string) => ({
  source: 'knowledge' as const,
  id,
});

describe('addItem', () => {
  it('adds a referenced object to a collection', () => {
    const collection = createCollection({ name: 'Items', type: 'References' });
    const updated = addItem(collection, { objectRef: knowledgeRef('doc-1') });

    expect(updated.items).toHaveLength(1);
    expect(updated.items[0].objectRef).toEqual(knowledgeRef('doc-1'));
    expect(updated.items[0].position).toBe(0);
    expect(updated.items[0].addedAt).toBeTruthy();
  });

  it('assigns incremental positions', () => {
    let collection = createCollection({ name: 'Ordered', type: 'Documents' });
    collection = addItem(collection, { objectRef: knowledgeRef('a') });
    collection = addItem(collection, { objectRef: knowledgeRef('b') });

    expect(collection.items[0].position).toBe(0);
    expect(collection.items[1].position).toBe(1);
  });

  it('adds items to a specific folder', () => {
    let collection = createCollection({ name: 'Foldered', type: 'Books' });
    collection = createFolder(collection, { name: 'Chapter 1' });
    const folderId = collection.folders[0].id;

    collection = addItem(collection, {
      objectRef: knowledgeRef('page-1'),
      folderId,
    });

    expect(collection.items[0].folderId).toBe(folderId);
  });

  it('deduplicates same object in same folder context', () => {
    let collection = createCollection({ name: 'Dedup', type: 'Media' });
    collection = addItem(collection, { objectRef: knowledgeRef('same') });
    collection = addItem(collection, { objectRef: knowledgeRef('same') });

    expect(collection.items).toHaveLength(1);
  });

  it('allows same object in different folders', () => {
    let collection = createCollection({ name: 'Multi-folder', type: 'Media' });
    collection = createFolder(collection, { name: 'A' });
    collection = createFolder(collection, { name: 'B' });
    const [folderA, folderB] = collection.folders;

    collection = addItem(collection, {
      objectRef: knowledgeRef('shared'),
      folderId: folderA.id,
    });
    collection = addItem(collection, {
      objectRef: knowledgeRef('shared'),
      folderId: folderB.id,
    });

    expect(collection.items).toHaveLength(2);
  });

  it('throws when folder does not exist', () => {
    const collection = createCollection({ name: 'Bad Folder', type: 'Audio' });

    expect(() =>
      addItem(collection, {
        objectRef: knowledgeRef('x'),
        folderId: 'nonexistent',
      }),
    ).toThrow('Folder not found');
  });
});

describe('removeItem', () => {
  it('removes an item by id', () => {
    let collection = createCollection({ name: 'Remove', type: 'Videos' });
    collection = addItem(collection, { objectRef: knowledgeRef('v1') });
    const itemId = collection.items[0].id;

    collection = removeItem(collection, itemId);
    expect(collection.items).toHaveLength(0);
  });

  it('throws when item not found', () => {
    const collection = createCollection({ name: 'Empty', type: 'Images' });

    expect(() => removeItem(collection, 'missing')).toThrow('Item not found');
  });
});

describe('moveItem', () => {
  it('moves an item to a different folder', () => {
    let collection = createCollection({ name: 'Move', type: 'Learning' });
    collection = createFolder(collection, { name: 'Module A' });
    collection = createFolder(collection, { name: 'Module B' });
    const [folderA, folderB] = collection.folders;

    collection = addItem(collection, {
      objectRef: knowledgeRef('lesson-1'),
      folderId: folderA.id,
    });
    const itemId = collection.items[0].id;

    collection = moveItem(collection, itemId, folderB.id);
    expect(collection.items[0].folderId).toBe(folderB.id);
  });

  it('moves an item to root when no folder specified', () => {
    let collection = createCollection({ name: 'To Root', type: 'Learning' });
    collection = createFolder(collection, { name: 'Temp' });
    const folderId = collection.folders[0].id;

    collection = addItem(collection, {
      objectRef: knowledgeRef('item'),
      folderId,
    });
    const itemId = collection.items[0].id;

    collection = moveItem(collection, itemId, undefined);
    expect(collection.items[0].folderId).toBeUndefined();
  });
});

describe('getItemsInFolder', () => {
  it('returns items sorted by position', () => {
    let collection = createCollection({ name: 'Sorted', type: 'Documents' });

    collection = addItem(collection, {
      objectRef: knowledgeRef('c'),
      position: 2,
    });
    collection = addItem(collection, {
      objectRef: knowledgeRef('a'),
      position: 0,
    });
    collection = addItem(collection, {
      objectRef: knowledgeRef('b'),
      position: 1,
    });

    const items = getItemsInFolder(collection);
    expect(items.map((i) => i.objectRef.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('getItemByRef', () => {
  it('finds an item by source and id', () => {
    let collection = createCollection({ name: 'Lookup', type: 'References' });
    collection = addItem(collection, { objectRef: knowledgeRef('find-me') });

    const found = getItemByRef(collection, 'knowledge', 'find-me');
    expect(found).toBeDefined();
    expect(found?.objectRef.id).toBe('find-me');
  });

  it('returns undefined when not found', () => {
    const collection = createCollection({ name: 'Empty', type: 'References' });
    expect(getItemByRef(collection, 'knowledge', 'missing')).toBeUndefined();
  });
});

describe('item lifecycle', () => {
  it('supports full add-move-remove cycle', () => {
    let collection = createCollection({ name: 'Lifecycle', type: 'Business' });
    collection = createFolder(collection, { name: 'Inbox' });
    collection = createFolder(collection, { name: 'Archive' });
    const inbox = collection.folders[0].id;
    const archive = collection.folders[1].id;

    collection = addItem(collection, {
      objectRef: { source: 'library', id: 'contract-42' },
      folderId: inbox,
    });
    const itemId = collection.items[0].id;

    collection = moveItem(collection, itemId, archive);
    expect(getItemsInFolder(collection, archive)).toHaveLength(1);

    collection = removeItem(collection, itemId);
    expect(collection.items).toHaveLength(0);
  });
});
