import { calculateCollectionHealth } from './health.js';
import type { Collection, HealthIssue, ValidationResult } from './types.js';

const VALID_STATUSES = new Set([
  'draft',
  'active',
  'published',
  'archived',
  'deprecated',
]);

const VALID_TYPES = new Set([
  'Research',
  'Projects',
  'Books',
  'Media',
  'Images',
  'Videos',
  'Audio',
  'Documents',
  'References',
  'Learning',
  'Engineering',
  'Business',
  'Personal',
  'Custom',
]);

const VALID_SOURCES = new Set([
  'knowledge',
  'library',
  'media',
  'identity',
  'taxonomy',
  'citations',
  'custom',
]);

export function validateCollection(collection: Collection): ValidationResult {
  const errors: HealthIssue[] = [];
  const warnings: HealthIssue[] = [];

  if (!collection.id) {
    errors.push({
      code: 'MISSING_ID',
      message: 'Collection must have an id',
      severity: 'error',
      field: 'id',
    });
  }

  if (!collection.name?.trim()) {
    errors.push({
      code: 'MISSING_NAME',
      message: 'Collection must have a non-empty name',
      severity: 'error',
      field: 'name',
    });
  }

  if (!VALID_TYPES.has(collection.type)) {
    errors.push({
      code: 'INVALID_TYPE',
      message: `Invalid collection type: ${collection.type}`,
      severity: 'error',
      field: 'type',
    });
  }

  if (!VALID_STATUSES.has(collection.status)) {
    errors.push({
      code: 'INVALID_STATUS',
      message: `Invalid collection status: ${collection.status}`,
      severity: 'error',
      field: 'status',
    });
  }

  if (!collection.createdAt) {
    errors.push({
      code: 'MISSING_CREATED_AT',
      message: 'Collection must have createdAt timestamp',
      severity: 'error',
      field: 'createdAt',
    });
  }

  if (!collection.updatedAt) {
    errors.push({
      code: 'MISSING_UPDATED_AT',
      message: 'Collection must have updatedAt timestamp',
      severity: 'error',
      field: 'updatedAt',
    });
  }

  for (const item of collection.items) {
    if (!item.id) {
      errors.push({
        code: 'ITEM_MISSING_ID',
        message: 'Collection item must have an id',
        severity: 'error',
        field: 'items',
      });
    }

    if (!item.objectRef?.id) {
      errors.push({
        code: 'ITEM_MISSING_REF',
        message: `Item ${item.id} missing object reference id`,
        severity: 'error',
        field: 'items',
      });
    }

    if (!VALID_SOURCES.has(item.objectRef?.source)) {
      errors.push({
        code: 'ITEM_INVALID_SOURCE',
        message: `Item ${item.id} has invalid source: ${item.objectRef?.source}`,
        severity: 'error',
        field: 'items',
      });
    }

    if (item.folderId && !collection.folders.some((f) => f.id === item.folderId)) {
      errors.push({
        code: 'ITEM_ORPHAN_FOLDER',
        message: `Item ${item.id} references non-existent folder ${item.folderId}`,
        severity: 'error',
        field: 'items',
      });
    }
  }

  for (const folder of collection.folders) {
    if (!folder.id) {
      errors.push({
        code: 'FOLDER_MISSING_ID',
        message: 'Collection folder must have an id',
        severity: 'error',
        field: 'folders',
      });
    }

    if (!folder.name?.trim()) {
      errors.push({
        code: 'FOLDER_MISSING_NAME',
        message: `Folder ${folder.id} must have a non-empty name`,
        severity: 'error',
        field: 'folders',
      });
    }

    if (
      folder.parentFolderId &&
      !collection.folders.some((f) => f.id === folder.parentFolderId)
    ) {
      errors.push({
        code: 'FOLDER_ORPHAN_PARENT',
        message: `Folder ${folder.id} references non-existent parent ${folder.parentFolderId}`,
        severity: 'error',
        field: 'folders',
      });
    }
  }

  for (const rel of collection.relationships) {
    if (!rel.targetCollectionId) {
      errors.push({
        code: 'REL_MISSING_TARGET',
        message: `Relationship ${rel.id} missing target collection id`,
        severity: 'error',
        field: 'relationships',
      });
    }

    if (rel.targetCollectionId === collection.id) {
      errors.push({
        code: 'REL_SELF_REFERENCE',
        message: 'Collection cannot have a relationship to itself',
        severity: 'error',
        field: 'relationships',
      });
    }
  }

  const folderIds = new Set(collection.folders.map((f) => f.id));
  for (const folder of collection.folders) {
    if (folder.parentFolderId === folder.id) {
      errors.push({
        code: 'FOLDER_SELF_PARENT',
        message: `Folder ${folder.id} cannot be its own parent`,
        severity: 'error',
        field: 'folders',
      });
    }

    if (hasFolderCycle(collection, folder.id, folderIds)) {
      errors.push({
        code: 'FOLDER_CYCLE',
        message: `Folder hierarchy contains a cycle involving ${folder.id}`,
        severity: 'error',
        field: 'folders',
      });
      break;
    }
  }

  const health = calculateCollectionHealth(collection);
  warnings.push(...health.warnings);

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

function hasFolderCycle(
  collection: Collection,
  startId: string,
  folderIds: Set<string>,
): boolean {
  const visited = new Set<string>();
  let current: string | undefined = startId;

  while (current) {
    if (visited.has(current)) {
      return true;
    }
    visited.add(current);

    const folder = collection.folders.find((f) => f.id === current);
    if (!folder?.parentFolderId) {
      return false;
    }
    if (!folderIds.has(folder.parentFolderId)) {
      return false;
    }
    current = folder.parentFolderId;
  }

  return false;
}
