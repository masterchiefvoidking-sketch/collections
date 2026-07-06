import { calculateCollectionHealth } from './health.js';
import { getMaxFolderDepth } from './folder.js';
import type { Collection, CollectionReport } from './types.js';

export function generateCollectionReport(collection: Collection): CollectionReport {
  const health = calculateCollectionHealth(collection);

  const itemsBySource: Record<string, number> = {};
  for (const item of collection.items) {
    const source = item.objectRef.source;
    itemsBySource[source] = (itemsBySource[source] ?? 0) + 1;
  }

  const rootItemCount = collection.items.filter((item) => !item.folderId).length;

  return {
    collectionId: collection.id,
    collectionName: collection.name,
    generatedAt: new Date().toISOString(),
    status: collection.status,
    type: collection.type,
    itemCount: collection.items.length,
    folderCount: collection.folders.length,
    relationshipCount: collection.relationships.length,
    rootItemCount,
    maxFolderDepth: getMaxFolderDepth(collection),
    itemsBySource,
    health,
  };
}

export function formatReportSummary(report: CollectionReport): string {
  const lines = [
    `Collection Report: ${report.collectionName}`,
    `ID: ${report.collectionId}`,
    `Status: ${report.status} | Type: ${report.type}`,
    `Items: ${report.itemCount} (${report.rootItemCount} at root)`,
    `Folders: ${report.folderCount} (max depth: ${report.maxFolderDepth})`,
    `Relationships: ${report.relationshipCount}`,
    `Health: ${report.health.status} (score: ${report.health.score})`,
  ];

  if (Object.keys(report.itemsBySource).length > 0) {
    const sources = Object.entries(report.itemsBySource)
      .map(([source, count]) => `${source}: ${count}`)
      .join(', ');
    lines.push(`Items by source: ${sources}`);
  }

  return lines.join('\n');
}
