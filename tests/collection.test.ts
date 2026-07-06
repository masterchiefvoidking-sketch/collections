import { describe, it, expect } from 'vitest';
import {
  createCollection,
  linkCollections,
  updateCollectionStatus,
} from '../src/collection.js';
import type { CollectionType } from '../src/types.js';

describe('createCollection', () => {
  it('creates a collection with draft status by default', () => {
    const collection = createCollection({
      name: 'Research Notes',
      type: 'Research',
    });

    expect(collection.id).toBeTruthy();
    expect(collection.name).toBe('Research Notes');
    expect(collection.type).toBe('Research');
    expect(collection.status).toBe('draft');
    expect(collection.items).toEqual([]);
    expect(collection.folders).toEqual([]);
    expect(collection.relationships).toEqual([]);
    expect(collection.createdAt).toBeTruthy();
    expect(collection.updatedAt).toBe(collection.createdAt);
  });

  it('accepts optional description, status, and metadata', () => {
    const collection = createCollection({
      name: 'Active Project',
      description: 'Q1 engineering work',
      type: 'Engineering',
      status: 'active',
      metadata: { owner: 'team-alpha' },
    });

    expect(collection.description).toBe('Q1 engineering work');
    expect(collection.status).toBe('active');
    expect(collection.metadata).toEqual({ owner: 'team-alpha' });
  });

  it('supports all collection types', () => {
    const types: CollectionType[] = [
      'Research', 'Projects', 'Books', 'Media', 'Images',
      'Videos', 'Audio', 'Documents', 'References', 'Learning',
      'Engineering', 'Business', 'Personal', 'Custom',
    ];

    for (const type of types) {
      const collection = createCollection({ name: type, type });
      expect(collection.type).toBe(type);
    }
  });
});

describe('collection lifecycle', () => {
  it('transitions through status states', () => {
    let collection = createCollection({ name: 'Lifecycle Test', type: 'Projects' });
    expect(collection.status).toBe('draft');

    collection = updateCollectionStatus(collection, 'active');
    expect(collection.status).toBe('active');

    collection = updateCollectionStatus(collection, 'published');
    expect(collection.status).toBe('published');

    collection = updateCollectionStatus(collection, 'archived');
    expect(collection.status).toBe('archived');

    collection = updateCollectionStatus(collection, 'deprecated');
    expect(collection.status).toBe('deprecated');
  });

  it('updates timestamp on status change', async () => {
    const collection = createCollection({ name: 'Timestamp Test', type: 'Personal' });
    await new Promise((resolve) => setTimeout(resolve, 5));
    const updated = updateCollectionStatus(collection, 'active');
    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(collection.createdAt).getTime(),
    );
  });
});

describe('linkCollections', () => {
  it('links two collections with a relationship', () => {
    const source = createCollection({ name: 'Parent', type: 'Projects' });
    const target = createCollection({ name: 'Child', type: 'Projects' });

    const linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'contains',
    });

    expect(linked.relationships).toHaveLength(1);
    expect(linked.relationships[0].targetCollectionId).toBe(target.id);
    expect(linked.relationships[0].relationshipType).toBe('contains');
  });

  it('prevents self-linking', () => {
    const collection = createCollection({ name: 'Self', type: 'Personal' });

    expect(() =>
      linkCollections(collection, {
        targetCollectionId: collection.id,
        relationshipType: 'references',
      }),
    ).toThrow('A collection cannot link to itself');
  });

  it('deduplicates identical relationships', () => {
    const source = createCollection({ name: 'Source', type: 'Research' });
    const target = createCollection({ name: 'Target', type: 'Research' });

    let linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'related_to',
    });
    linked = linkCollections(linked, {
      targetCollectionId: target.id,
      relationshipType: 'related_to',
    });

    expect(linked.relationships).toHaveLength(1);
  });

  it('allows multiple relationship types to same target', () => {
    const source = createCollection({ name: 'Source', type: 'Books' });
    const target = createCollection({ name: 'Target', type: 'Books' });

    let linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'contains',
    });
    linked = linkCollections(linked, {
      targetCollectionId: target.id,
      relationshipType: 'derived_from',
    });

    expect(linked.relationships).toHaveLength(2);
  });
});
