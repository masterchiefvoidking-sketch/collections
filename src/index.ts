export type {
  Collection,
  CollectionFolder,
  CollectionHealth,
  CollectionItem,
  CollectionRelationship,
  CollectionReport,
  CollectionStatus,
  CollectionType,
  CreateCollectionInput,
  AddItemInput,
  CreateFolderInput,
  LinkCollectionsInput,
  HealthIssue,
  ObjectRef,
  ObjectSource,
  RelationshipType,
  ValidationResult,
} from './types.js';

export {
  createCollection,
  linkCollections,
  updateCollectionStatus,
  touchCollection,
  createId,
  nowIso,
} from './collection.js';

export {
  addItem,
  removeItem,
  moveItem,
  getItemsInFolder,
  getItemByRef,
} from './item.js';

export {
  createFolder,
  getChildFolders,
  getFolderDepth,
  getMaxFolderDepth,
  getFolderPath,
  removeFolder,
  moveFolder,
} from './folder.js';

export {
  getRelationshipsByType,
  getLinkedCollectionIds,
  hasRelationship,
  removeRelationship,
  RELATIONSHIP_LABELS,
} from './relationship.js';

export { calculateCollectionHealth } from './health.js';

export { generateCollectionReport, formatReportSummary } from './report.js';

export { validateCollection } from './validate.js';
