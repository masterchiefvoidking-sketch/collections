import { describe, it, expect } from 'vitest';
import { createCollection, linkCollections } from '../src/collection.js';
import { addItem } from '../src/item.js';
import { createFolder } from '../src/folder.js';
import {
  generateCollectionReport,
  formatReportSummary,
} from '../src/report.js';

describe('generateCollectionReport', () => {
  it('generates a complete report for a collection', () => {
    let collection = createCollection({
      name: 'Report Test',
      type: 'Engineering',
      status: 'active',
    });
    collection = createFolder(collection, { name: 'Specs' });
    const folderId = collection.folders[0].id;

    collection = addItem(collection, {
      objectRef: { source: 'knowledge', id: 'spec-1' },
      folderId,
    });
    collection = addItem(collection, {
      objectRef: { source: 'library', id: 'doc-1' },
    });

    const other = createCollection({ name: 'Related', type: 'Engineering' });
    collection = linkCollections(collection, {
      targetCollectionId: other.id,
      relationshipType: 'related_to',
    });

    const report = generateCollectionReport(collection);

    expect(report.collectionId).toBe(collection.id);
    expect(report.collectionName).toBe('Report Test');
    expect(report.status).toBe('active');
    expect(report.type).toBe('Engineering');
    expect(report.itemCount).toBe(2);
    expect(report.folderCount).toBe(1);
    expect(report.relationshipCount).toBe(1);
    expect(report.rootItemCount).toBe(1);
    expect(report.maxFolderDepth).toBe(0);
    expect(report.itemsBySource).toEqual({ knowledge: 1, library: 1 });
    expect(report.health).toBeDefined();
    expect(report.generatedAt).toBeTruthy();
  });

  it('reports zero counts for empty collection', () => {
    const collection = createCollection({ name: 'Empty', type: 'Custom' });
    const report = generateCollectionReport(collection);

    expect(report.itemCount).toBe(0);
    expect(report.folderCount).toBe(0);
    expect(report.relationshipCount).toBe(0);
    expect(report.rootItemCount).toBe(0);
    expect(report.maxFolderDepth).toBe(0);
    expect(report.itemsBySource).toEqual({});
  });
});

describe('formatReportSummary', () => {
  it('produces a human-readable summary', () => {
    const collection = createCollection({
      name: 'Summary Test',
      type: 'Business',
      status: 'draft',
    });
    const report = generateCollectionReport(collection);
    const summary = formatReportSummary(report);

    expect(summary).toContain('Summary Test');
    expect(summary).toContain('draft');
    expect(summary).toContain('Business');
    expect(summary).toContain('Health:');
  });
});
