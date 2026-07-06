import { createId, nowIso } from './collection.js';
import type { AddItemInput, Collection, CollectionItem } from './types.js';

function nextPosition(collection: Collection, folderId?: string): number {
  const siblings = collection.items.filter((item) => item.folderId === folderId);
  if (siblings.length === 0) {
    return 0;
  }
  return Math.max(...siblings.map((item) => item.position)) + 1;
}

function findItem(collection: Collection, itemId: string): CollectionItem {
  const item = collection.items.find((i) => i.id === itemId);
  if (!item) {
    throw new Error(`Item not found: ${itemId}`);
  }
  return item;
}

function assertFolderExists(collection: Collection, folderId: string): void {
  const folder = collection.folders.find((f) => f.id === folderId);
  if (!folder) {
    throw new Error(`Folder not found: ${folderId}`);
  }
}

export function addItem(collection: Collection, input: AddItemInput): Collection {
  if (input.folderId) {
    assertFolderExists(collection, input.folderId);
  }

  const duplicate = collection.items.find(
    (item) =>
      item.objectRef.source === input.objectRef.source &&
      item.objectRef.id === input.objectRef.id &&
      item.folderId === input.folderId,
  );

  if (duplicate) {
    return collection;
  }

  const item: CollectionItem = {
    id: createId(),
    objectRef: input.objectRef,
    folderId: input.folderId,
    position: input.position ?? nextPosition(collection, input.folderId),
    addedAt: nowIso(),
    metadata: input.metadata ?? {},
  };

  return {
    ...collection,
    items: [...collection.items, item],
    updatedAt: nowIso(),
  };
}

export function removeItem(collection: Collection, itemId: string): Collection {
  const exists = collection.items.some((item) => item.id === itemId);
  if (!exists) {
    throw new Error(`Item not found: ${itemId}`);
  }

  return {
    ...collection,
    items: collection.items.filter((item) => item.id !== itemId),
    updatedAt: nowIso(),
  };
}

export function moveItem(
  collection: Collection,
  itemId: string,
  targetFolderId?: string,
  position?: number,
): Collection {
  findItem(collection, itemId);

  if (targetFolderId) {
    assertFolderExists(collection, targetFolderId);
  }

  const resolvedPosition =
    position ?? nextPosition(collection, targetFolderId);

  return {
    ...collection,
    items: collection.items.map((item) =>
      item.id === itemId
        ? { ...item, folderId: targetFolderId, position: resolvedPosition }
        : item,
    ),
    updatedAt: nowIso(),
  };
}

export function getItemsInFolder(
  collection: Collection,
  folderId?: string,
): CollectionItem[] {
  return collection.items
    .filter((item) => item.folderId === folderId)
    .sort((a, b) => a.position - b.position);
}

export function getItemByRef(
  collection: Collection,
  source: string,
  objectId: string,
): CollectionItem | undefined {
  return collection.items.find(
    (item) => item.objectRef.source === source && item.objectRef.id === objectId,
  );
}
