import { getMaxFolderDepth } from './folder.js';
import type { Collection, CollectionHealth, HealthIssue } from './types.js';

const HEALTHY_THRESHOLD = 80;
const WARNING_THRESHOLD = 50;

export function calculateCollectionHealth(collection: Collection): CollectionHealth {
  const issues: HealthIssue[] = [];
  const warnings: HealthIssue[] = [];
  const recommendations: string[] = [];

  if (!collection.name.trim()) {
    issues.push({
      code: 'EMPTY_NAME',
      message: 'Collection name is empty',
      severity: 'error',
      field: 'name',
    });
  }

  if (collection.items.length === 0 && collection.status === 'published') {
    warnings.push({
      code: 'EMPTY_PUBLISHED',
      message: 'Published collection has no items',
      severity: 'warning',
      field: 'items',
    });
    recommendations.push('Add items before publishing, or change status to draft');
  }

  if (collection.status === 'deprecated' && collection.items.length > 0) {
    warnings.push({
      code: 'DEPRECATED_WITH_ITEMS',
      message: 'Deprecated collection still contains items',
      severity: 'warning',
      field: 'status',
    });
    recommendations.push('Archive or migrate items from deprecated collection');
  }

  const orphanItems = collection.items.filter(
    (item) => item.folderId && !collection.folders.some((f) => f.id === item.folderId),
  );

  for (const item of orphanItems) {
    issues.push({
      code: 'ORPHAN_ITEM',
      message: `Item ${item.id} references missing folder ${item.folderId}`,
      severity: 'error',
      field: 'items',
    });
  }

  const duplicateRefs = findDuplicateObjectRefs(collection);
  for (const ref of duplicateRefs) {
    warnings.push({
      code: 'DUPLICATE_REF',
      message: `Object ${ref.source}:${ref.id} appears multiple times in the same folder context`,
      severity: 'warning',
      field: 'items',
    });
  }

  const emptyFolders = collection.folders.filter(
    (folder) =>
      !collection.items.some((item) => item.folderId === folder.id) &&
      !collection.folders.some((f) => f.parentFolderId === folder.id),
  );

  for (const folder of emptyFolders) {
    warnings.push({
      code: 'EMPTY_FOLDER',
      message: `Folder "${folder.name}" is empty`,
      severity: 'warning',
      field: 'folders',
    });
    recommendations.push(`Remove empty folder "${folder.name}" or add items`);
  }

  if (collection.status === 'draft' && collection.items.length > 10) {
    recommendations.push('Consider activating collection with substantial content');
  }

  const depth = getMaxFolderDepth(collection);
  if (depth > 5) {
    warnings.push({
      code: 'DEEP_HIERARCHY',
      message: `Folder hierarchy depth (${depth}) exceeds recommended maximum of 5`,
      severity: 'warning',
      field: 'folders',
    });
    recommendations.push('Flatten folder hierarchy for easier navigation');
  }

  const errorCount = issues.length;
  const warningCount = warnings.length;
  const score = Math.max(0, 100 - errorCount * 20 - warningCount * 5);

  let status: CollectionHealth['status'];
  if (errorCount > 0) {
    status = 'critical';
  } else if (warningCount > 0 || score < HEALTHY_THRESHOLD) {
    status = 'warning';
  } else {
    status = 'healthy';
  }

  if (score < WARNING_THRESHOLD && status !== 'critical') {
    status = 'warning';
  }

  return {
    score,
    status,
    issues,
    warnings,
    recommendations: [...new Set(recommendations)],
  };
}

function findDuplicateObjectRefs(
  collection: Collection,
): Array<{ source: string; id: string }> {
  const seen = new Map<string, number>();
  const duplicates: Array<{ source: string; id: string }> = [];

  for (const item of collection.items) {
    const key = `${item.objectRef.source}:${item.objectRef.id}:${item.folderId ?? 'root'}`;
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    if (count === 2) {
      duplicates.push({
        source: item.objectRef.source,
        id: item.objectRef.id,
      });
    }
  }

  return duplicates;
}
