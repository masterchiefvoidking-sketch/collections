import { createId, nowIso } from './collection.js';
import type { Collection, CollectionFolder, CreateFolderInput } from './types.js';

function findFolder(collection: Collection, folderId: string): CollectionFolder {
  const folder = collection.folders.find((f) => f.id === folderId);
  if (!folder) {
    throw new Error(`Folder not found: ${folderId}`);
  }
  return folder;
}

function nextFolderPosition(
  collection: Collection,
  parentFolderId?: string,
): number {
  const siblings = collection.folders.filter(
    (f) => f.parentFolderId === parentFolderId,
  );
  if (siblings.length === 0) {
    return 0;
  }
  return Math.max(...siblings.map((f) => f.position)) + 1;
}

function wouldCreateCycle(
  collection: Collection,
  folderId: string,
  newParentId: string,
): boolean {
  let current: string | undefined = newParentId;
  while (current) {
    if (current === folderId) {
      return true;
    }
    const parent = collection.folders.find((f) => f.id === current);
    current = parent?.parentFolderId;
  }
  return false;
}

export function createFolder(
  collection: Collection,
  input: CreateFolderInput,
): Collection {
  if (input.parentFolderId) {
    findFolder(collection, input.parentFolderId);
  }

  const folder: CollectionFolder = {
    id: createId(),
    name: input.name,
    parentFolderId: input.parentFolderId,
    position: input.position ?? nextFolderPosition(collection, input.parentFolderId),
    createdAt: nowIso(),
  };

  return {
    ...collection,
    folders: [...collection.folders, folder],
    updatedAt: nowIso(),
  };
}

export function getChildFolders(
  collection: Collection,
  parentFolderId?: string,
): CollectionFolder[] {
  return collection.folders
    .filter((f) => f.parentFolderId === parentFolderId)
    .sort((a, b) => a.position - b.position);
}

export function getFolderDepth(
  collection: Collection,
  folderId: string,
  visited: Set<string> = new Set(),
): number {
  if (visited.has(folderId)) {
    return 0;
  }
  visited.add(folderId);

  const folder = collection.folders.find((f) => f.id === folderId);
  if (!folder?.parentFolderId) {
    return 0;
  }

  const parent = collection.folders.find((f) => f.id === folder.parentFolderId);
  if (!parent) {
    return 0;
  }

  return 1 + getFolderDepth(collection, folder.parentFolderId, visited);
}

export function getMaxFolderDepth(collection: Collection): number {
  if (collection.folders.length === 0) {
    return 0;
  }
  return Math.max(
    ...collection.folders.map((f) => getFolderDepth(collection, f.id)),
  );
}

export function getFolderPath(
  collection: Collection,
  folderId: string,
): CollectionFolder[] {
  const folder = findFolder(collection, folderId);
  if (!folder.parentFolderId) {
    return [folder];
  }
  return [...getFolderPath(collection, folder.parentFolderId), folder];
}

export function removeFolder(
  collection: Collection,
  folderId: string,
  options?: { cascade?: boolean },
): Collection {
  findFolder(collection, folderId);
  const cascade = options?.cascade ?? false;

  const childFolderIds = getDescendantFolderIds(collection, folderId);
  const allFolderIds = new Set([folderId, ...childFolderIds]);

  if (!cascade) {
    const hasItems = collection.items.some(
      (item) => item.folderId && allFolderIds.has(item.folderId),
    );
    if (hasItems) {
      throw new Error(`Folder ${folderId} contains items; use cascade or move items first`);
    }
  }

  return {
    ...collection,
    folders: collection.folders.filter((f) => !allFolderIds.has(f.id)),
    items: cascade
      ? collection.items.filter(
          (item) => !item.folderId || !allFolderIds.has(item.folderId),
        )
      : collection.items.map((item) =>
          item.folderId && allFolderIds.has(item.folderId)
            ? { ...item, folderId: undefined }
            : item,
        ),
    updatedAt: nowIso(),
  };
}

function getDescendantFolderIds(
  collection: Collection,
  parentId: string,
): string[] {
  const children = collection.folders.filter((f) => f.parentFolderId === parentId);
  return children.flatMap((child) => [
    child.id,
    ...getDescendantFolderIds(collection, child.id),
  ]);
}

export function moveFolder(
  collection: Collection,
  folderId: string,
  newParentFolderId?: string,
): Collection {
  findFolder(collection, folderId);

  if (newParentFolderId) {
    findFolder(collection, newParentFolderId);
    if (wouldCreateCycle(collection, folderId, newParentFolderId)) {
      throw new Error('Cannot move folder: would create circular hierarchy');
    }
  }

  return {
    ...collection,
    folders: collection.folders.map((f) =>
      f.id === folderId ? { ...f, parentFolderId: newParentFolderId } : f,
    ),
    updatedAt: nowIso(),
  };
}
