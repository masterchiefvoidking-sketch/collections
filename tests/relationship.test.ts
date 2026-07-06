import { describe, it, expect } from 'vitest';
import { createCollection, linkCollections } from '../src/collection.js';
import {
  getRelationshipsByType,
  getLinkedCollectionIds,
  hasRelationship,
  removeRelationship,
  RELATIONSHIP_LABELS,
} from '../src/relationship.js';

describe('collection linking', () => {
  it('tracks linked collection ids', () => {
    const a = createCollection({ name: 'A', type: 'Research' });
    const b = createCollection({ name: 'B', type: 'Research' });
    const c = createCollection({ name: 'C', type: 'Research' });

    let linked = linkCollections(a, {
      targetCollectionId: b.id,
      relationshipType: 'contains',
    });
    linked = linkCollections(linked, {
      targetCollectionId: c.id,
      relationshipType: 'references',
    });

    expect(getLinkedCollectionIds(linked)).toEqual([b.id, c.id]);
  });

  it('filters relationships by type', () => {
    const source = createCollection({ name: 'Source', type: 'Projects' });
    const targetA = createCollection({ name: 'A', type: 'Projects' });
    const targetB = createCollection({ name: 'B', type: 'Projects' });

    let linked = linkCollections(source, {
      targetCollectionId: targetA.id,
      relationshipType: 'parent_of',
    });
    linked = linkCollections(linked, {
      targetCollectionId: targetB.id,
      relationshipType: 'related_to',
    });
    linked = linkCollections(linked, {
      targetCollectionId: targetA.id,
      relationshipType: 'derived_from',
    });

    expect(getRelationshipsByType(linked, 'parent_of')).toHaveLength(1);
    expect(getRelationshipsByType(linked, 'related_to')).toHaveLength(1);
    expect(getRelationshipsByType(linked, 'derived_from')).toHaveLength(1);
  });

  it('checks for specific relationships', () => {
    const source = createCollection({ name: 'Source', type: 'Books' });
    const target = createCollection({ name: 'Target', type: 'Books' });

    const linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'child_of',
    });

    expect(hasRelationship(linked, target.id)).toBe(true);
    expect(hasRelationship(linked, target.id, 'child_of')).toBe(true);
    expect(hasRelationship(linked, target.id, 'contains')).toBe(false);
    expect(hasRelationship(linked, 'other-id')).toBe(false);
  });

  it('removes a relationship by id', () => {
    const source = createCollection({ name: 'Source', type: 'Learning' });
    const target = createCollection({ name: 'Target', type: 'Learning' });

    let linked = linkCollections(source, {
      targetCollectionId: target.id,
      relationshipType: 'references',
    });
    const relId = linked.relationships[0].id;

    linked = removeRelationship(linked, relId);
    expect(linked.relationships).toHaveLength(0);
  });

  it('throws when removing nonexistent relationship', () => {
    const collection = createCollection({ name: 'Empty', type: 'Personal' });

    expect(() => removeRelationship(collection, 'missing')).toThrow(
      'Relationship not found',
    );
  });

  it('provides human-readable relationship labels', () => {
    expect(RELATIONSHIP_LABELS.contains).toBeTruthy();
    expect(RELATIONSHIP_LABELS.references).toBeTruthy();
    expect(RELATIONSHIP_LABELS.derived_from).toBeTruthy();
    expect(RELATIONSHIP_LABELS.related_to).toBeTruthy();
    expect(RELATIONSHIP_LABELS.parent_of).toBeTruthy();
    expect(RELATIONSHIP_LABELS.child_of).toBeTruthy();
  });
});
