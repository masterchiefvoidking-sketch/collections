# Health Model

Collection health assesses the quality, completeness, and structural integrity of a collection.

## Structure

```typescript
interface CollectionHealth {
  score: number;                              // 0–100
  status: 'healthy' | 'warning' | 'critical';
  issues: HealthIssue[];                      // errors
  warnings: HealthIssue[];                  // non-fatal concerns
  recommendations: string[];                  // suggested actions
}
```

## Scoring

Health score starts at 100 and decreases based on findings:

| Finding | Score impact |
|---------|-------------|
| Error (issue) | −20 per issue |
| Warning | −5 per warning |

Score is clamped to 0 minimum.

## Status thresholds

| Status | Condition |
|--------|-----------|
| `healthy` | No errors, score ≥ 80 |
| `warning` | No errors but warnings present, or score < 80 |
| `critical` | One or more errors present |

## Health checks

### Errors (critical)

| Code | Condition |
|------|-----------|
| `EMPTY_NAME` | Collection name is empty |
| `ORPHAN_ITEM` | Item references a folder that does not exist |

### Warnings

| Code | Condition |
|------|-----------|
| `EMPTY_PUBLISHED` | Published collection has no items |
| `DEPRECATED_WITH_ITEMS` | Deprecated collection still contains items |
| `DUPLICATE_REF` | Same object appears multiple times in same folder context |
| `EMPTY_FOLDER` | Folder exists but contains no items and no child folders |
| `DEEP_HIERARCHY` | Folder nesting exceeds recommended depth of 5 |

## Recommendations

The health engine generates actionable recommendations:

- "Add items before publishing, or change status to draft"
- "Archive or migrate items from deprecated collection"
- "Remove empty folder or add items"
- "Consider activating collection with substantial content"
- "Flatten folder hierarchy for easier navigation"

Recommendations are deduplicated.

## Usage

```typescript
const health = calculateCollectionHealth(collection);

if (health.status === 'critical') {
  console.error('Collection has critical issues:', health.issues);
}

for (const rec of health.recommendations) {
  console.log('Suggestion:', rec);
}
```

## Health vs validation

| | Health | Validation |
|---|--------|------------|
| Purpose | Quality assessment | Structural integrity |
| Errors block usage | No | Yes (`valid: false`) |
| Includes warnings | Yes | Yes |
| Score | Yes | No |

Use `validateCollection()` before persisting. Use `calculateCollectionHealth()` for ongoing quality monitoring.

## Reports

Health is embedded in `CollectionReport` via `generateCollectionReport()`. See the report module for full report structure.
