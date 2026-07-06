import { describe, it, expect } from 'vitest';
import { createCollection, linkCollections } from '../src/collection.js';
import { addItem } from '../src/item.js';
import { createFolder } from '../src/folder.js';
import { validateCollection } from '../src/validate.js';

describe('validateCollection', () => {
  it('validates a well-formed collection', () => {
    let collection = createCollection({
      name: 'Valid',
      type: 'Research',
      status: 'active',
    });
    collection = createFolder(collection, { name: 'Notes' });
    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'note-1' },
      folderId: collection.folders[0].id,
    });

    const result = validateCollection(collection);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('detects orphan items', () => {
    const collection = {
      ...createCollection({ name: 'Orphan', type: 'Documents' }),
      items: [
        {
          id: 'orphan-item',
          objectRef: { source: 'library' as const, id: 'doc' },
          folderId: 'ghost-folder',
          position: 0,
          addedAt: new Date().toISOString(),
          metadata: {},
        },
      ],
    };

    const result = validateCollection(collection);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'ITEM_ORPHAN_FOLDER')).toBe(true);
  });

  it('detects self-referencing relationships', () => {
    let collection = createCollection({ name: 'Self Ref', type: 'Projects' });
    collection = {
      ...collection,
      relationships: [
        {
          id: 'rel-1',
          targetCollectionId: collection.id,
          relationshipType: 'references',
          createdAt: new Date().toISOString(),
          metadata: {},
        },
      ],
    };

    const result = validateCollection(collection);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'REL_SELF_REFERENCE')).toBe(true);
  });

  it('detects folder cycles', () => {
    let collection = createCollection({ name: 'Cycle', type: 'Learning' });
    collection = createFolder(collection, { name: 'A' });
    collection = createFolder(collection, { name: 'B' });

    const aId = collection.folders[0].id;
    const bId = collection.folders[1].id;

    collection = {
      ...collection,
      folders: collection.folders.map((f) => {
        if (f.id === aId) return { ...f, parentFolderId: bId };
        if (f.id === bId) return { ...f, parentFolderId: aId };
        return f;
      }),
    };

    const result = validateCollection(collection);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'FOLDER_CYCLE')).toBe(true);
  });

  it('detects orphan folder parents', () => {
    let collection = createCollection({ name: 'Orphan Parent', type: 'Books' });
    collection = createFolder(collection, { name: 'Lost' });
    collection = {
      ...collection,
      folders: [{ ...collection.folders[0], parentFolderId: 'missing-parent' }],
    };

    const result = validateCollection(collection);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === 'FOLDER_ORPHAN_PARENT')).toBe(true);
  });

  it('includes health warnings in validation result', () => {
    const collection = createCollection({
      name: 'Warnings',
      type: 'Media',
      status: 'published',
    });

    const result = validateCollection(collection);

    expect(result.valid).toBe(true);
    expect(result.warnings.some((w) => w.code === 'EMPTY_PUBLISHED')).toBe(true);
  });

  it('validates linked collections', () => {
    const source = createCollection({ name: 'Source', type: 'References' });
    const target = createCollection({ name: 'Target', type: 'References' });
    const linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'contains',
    });

    const result = validateCollection(linked);
    expect(result.valid).toBe(true);
  });
});
