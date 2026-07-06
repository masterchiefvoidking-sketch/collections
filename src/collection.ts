import { randomUUID } from 'node:crypto';
import type {
  Collection,
  CollectionRelationship,
  CreateCollectionInput,
  LinkCollectionsInput,
} from './types.js';

export function createId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createCollection(input: CreateCollectionInput): Collection {
  const timestamp = nowIso();

  return {
    id: createId(),
    name: input.name,
    description: input.description,
    type: input.type,
    status: input.status ?? 'draft',
    items: [],
    folders: [],
    relationships: [],
    metadata: input.metadata ?? {},
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function linkCollections(
  collection: Collection,
  input: LinkCollectionsInput,
): Collection {
  if (input.targetCollectionId === collection.id) {
    throw new Error('A collection cannot link to itself');
  }

  const existing = collection.relationships.find(
    (r) =>
      r.targetCollectionId === input.targetCollectionId &&
      r.relationshipType === input.relationshipType,
  );

  if (existing) {
    return collection;
  }

  const relationship: CollectionRelationship = {
    id: createId(),
    targetCollectionId: input.targetCollectionId,
    relationshipType: input.relationshipType,
    createdAt: nowIso(),
    metadata: input.metadata ?? {},
  };

  return {
    ...collection,
    relationships: [...collection.relationships, relationship],
    updatedAt: nowIso(),
  };
}

export function updateCollectionStatus(
  collection: Collection,
  status: Collection['status'],
): Collection {
  return {
    ...collection,
    status,
    updatedAt: nowIso(),
  };
}

export function touchCollection(collection: Collection): Collection {
  return {
    ...collection,
    updatedAt: nowIso(),
  };
}
