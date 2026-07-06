import { describe, it, expect } from 'vitest';
import { createCollection } from '../src/collection.js';
import { addItem } from '../src/item.js';
import { createFolder } from '../src/folder.js';
import { calculateCollectionHealth } from '../src/health.js';

describe('calculateCollectionHealth', () => {
  it('returns healthy score for a well-formed collection', () => {
    let collection = createCollection({
      name: 'Healthy Collection',
      type: 'Research',
      status: 'active',
    });
    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'doc-1' },
    });

    const health = calculateCollectionHealth(collection);

    expect(health.status).toBe('healthy');
    expect(health.score).toBeGreaterThanOrEqual(80);
    expect(health.issues).toHaveLength(0);
  });

  it('flags empty published collections', () => {
    const collection = createCollection({
      name: 'Empty Published',
      type: 'Books',
      status: 'published',
    });

    const health = calculateCollectionHealth(collection);

    expect(health.warnings.some((w) => w.code === 'EMPTY_PUBLISHED')).toBe(true);
    expect(health.recommendations.length).toBeGreaterThan(0);
  });

  it('flags orphan items referencing missing folders', () => {
    const collection = {
      ...createCollection({ name: 'Orphans', type: 'Documents' }),
      items: [
        {
          id: 'orphan-item',
          objectRef: { source: 'library' as const, id: 'orphan' },
          folderId: 'deleted-folder',
          position: 0,
          addedAt: new Date().toISOString(),
          metadata: {},
        },
      ],
    };

    const health = calculateCollectionHealth(collection);

    expect(health.status).toBe('critical');
    expect(health.issues.some((i) => i.code === 'ORPHAN_ITEM')).toBe(true);
    expect(health.score).toBeLessThanOrEqual(80);
  });

  it('warns about empty folders', () => {
    let collection = createCollection({ name: 'Empty Folders', type: 'Media' });
    collection = createFolder(collection, { name: 'Unused' });

    const health = calculateCollectionHealth(collection);

    expect(health.warnings.some((w) => w.code === 'EMPTY_FOLDER')).toBe(true);
  });

  it('warns about deprecated collections with items', () => {
    let collection = createCollection({
      name: 'Deprecated',
      type: 'Personal',
      status: 'deprecated',
    });
    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'old-item' },
    });

    const health = calculateCollectionHealth(collection);

    expect(health.warnings.some((w) => w.code === 'DEPRECATED_WITH_ITEMS')).toBe(
      true,
    );
  });

  it('warns about deep folder hierarchies', () => {
    let collection = createCollection({ name: 'Deep', type: 'Learning' });
    collection = createFolder(collection, { name: 'L1' });
    let parentId = collection.folders[0].id;

    for (let i = 2; i <= 7; i++) {
      collection = createFolder(collection, {
        name: `L${i}`,
        parentFolderId: parentId,
      });
      parentId = collection.folders[collection.folders.length - 1].id;
    }

    const health = calculateCollectionHealth(collection);

    expect(health.warnings.some((w) => w.code === 'DEEP_HIERARCHY')).toBe(true);
  });

  it('deduplicates recommendations', () => {
    let collection = createCollection({ name: 'Multi Empty', type: 'Images' });
    collection = createFolder(collection, { name: 'Empty A' });
    collection = createFolder(collection, { name: 'Empty B' });

    const health = calculateCollectionHealth(collection);
    const recSet = new Set(health.recommendations);
    expect(recSet.size).toBe(health.recommendations.length);
  });
});
