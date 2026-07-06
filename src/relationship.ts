import type {
  Collection,
  CollectionRelationship,
  RelationshipType,
} from './types.js';

export function getRelationshipsByType(
  collection: Collection,
  type: RelationshipType,
): CollectionRelationship[] {
  return collection.relationships.filter((r) => r.relationshipType === type);
}

export function getLinkedCollectionIds(collection: Collection): string[] {
  return collection.relationships.map((r) => r.targetCollectionId);
}

export function hasRelationship(
  collection: Collection,
  targetCollectionId: string,
  type?: RelationshipType,
): boolean {
  return collection.relationships.some(
    (r) =>
      r.targetCollectionId === targetCollectionId &&
      (type === undefined || r.relationshipType === type),
  );
}

export function removeRelationship(
  collection: Collection,
  relationshipId: string,
): Collection {
  const exists = collection.relationships.some((r) => r.id === relationshipId);
  if (!exists) {
    throw new Error(`Relationship not found: ${relationshipId}`);
  }

  return {
    ...collection,
    relationships: collection.relationships.filter((r) => r.id !== relationshipId),
    updatedAt: new Date().toISOString(),
  };
}

export const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  contains: 'Contains the target collection',
  references: 'References the target collection',
  derived_from: 'Derived from the target collection',
  related_to: 'Related to the target collection',
  parent_of: 'Parent of the target collection',
  child_of: 'Child of the target collection',
};
