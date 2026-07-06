/**
 * Core type definitions for the collections knowledge machine.
 * Collections reference external objects — they never own storage.
 */

export type CollectionStatus =
  | 'draft'
  | 'active'
  | 'published'
  | 'archived'
  | 'deprecated';

export type CollectionType =
  | 'Research'
  | 'Projects'
  | 'Books'
  | 'Media'
  | 'Images'
  | 'Videos'
  | 'Audio'
  | 'Documents'
  | 'References'
  | 'Learning'
  | 'Engineering'
  | 'Business'
  | 'Personal'
  | 'Custom';

export type ObjectSource =
  | 'knowledge'
  | 'library'
  | 'media'
  | 'identity'
  | 'taxonomy'
  | 'citations'
  | 'custom';

export type RelationshipType =
  | 'contains'
  | 'references'
  | 'derived_from'
  | 'related_to'
  | 'parent_of'
  | 'child_of';

export interface ObjectRef {
  /** Ecosystem source system (knowledge, library, etc.) */
  source: ObjectSource;
  /** Identifier within the source system */
  id: string;
  /** Optional URI for cross-system resolution */
  uri?: string;
}

export interface CollectionItem {
  id: string;
  /** Reference to an existing object — never duplicated */
  objectRef: ObjectRef;
  /** Optional parent folder within this collection */
  folderId?: string;
  /** Sort position within folder or root */
  position: number;
  addedAt: string;
  metadata: Record<string, unknown>;
}

export interface CollectionFolder {
  id: string;
  name: string;
  /** Parent folder for nested hierarchy */
  parentFolderId?: string;
  position: number;
  createdAt: string;
}

export interface CollectionRelationship {
  id: string;
  /** Target collection being linked */
  targetCollectionId: string;
  relationshipType: RelationshipType;
  createdAt: string;
  metadata: Record<string, unknown>;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  type: CollectionType;
  status: CollectionStatus;
  items: CollectionItem[];
  folders: CollectionFolder[];
  relationships: CollectionRelationship[];
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface HealthIssue {
  code: string;
  message: string;
  severity: 'error' | 'warning';
  field?: string;
}

export interface CollectionHealth {
  score: number;
  status: 'healthy' | 'warning' | 'critical';
  issues: HealthIssue[];
  warnings: HealthIssue[];
  recommendations: string[];
}

export interface CollectionReport {
  collectionId: string;
  collectionName: string;
  generatedAt: string;
  status: CollectionStatus;
  type: CollectionType;
  itemCount: number;
  folderCount: number;
  relationshipCount: number;
  rootItemCount: number;
  maxFolderDepth: number;
  itemsBySource: Record<string, number>;
  health: CollectionHealth;
}

export interface ValidationResult {
  valid: boolean;
  errors: HealthIssue[];
  warnings: HealthIssue[];
}

export interface CreateCollectionInput {
  name: string;
  description?: string;
  type: CollectionType;
  status?: CollectionStatus;
  metadata?: Record<string, unknown>;
}

export interface AddItemInput {
  objectRef: ObjectRef;
  folderId?: string;
  position?: number;
  metadata?: Record<string, unknown>;
}

export interface CreateFolderInput {
  name: string;
  parentFolderId?: string;
  position?: number;
}

export interface LinkCollectionsInput {
  targetCollectionId: string;
  relationshipType: RelationshipType;
  metadata?: Record<string, unknown>;
}
