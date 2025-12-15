export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneNumber?: string;
  avatarUrl?: string;
  blocked?: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
  userRoles?: Array<{
    id: string;
    userId: string;
    roleId: string;
    role?: Role;
  }>;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Unit {
  id: number;
  code: string;
  name: string;
  description?: string;
  status?: string;
  parentId?: number | null;
  parent?: Unit;
  children?: Unit[];
  createdAt: string;
  updatedAt: string;
}

export interface LevelTopic {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface MajorTopic {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentType {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export const TopicStatus = {
  PENDING: "PENDING",
  ONGOING: "ONGOING",
  COMPLETED: "COMPLETED",
  ARCHIVED: "ARCHIVED",
  REJECTED: "REJECTED",
  APPROVED: "APPROVED",
} as const;

export type TopicStatus = (typeof TopicStatus)[keyof typeof TopicStatus];

export interface Topic {
  id: number;
  title: string;
  description?: string;
  status: TopicStatus;
  unitId: number;
  unit: Unit;
  ownerId: string;
  owner: User;
  coAuthors: string[];
  reason?: string;
  levelId: number;
  level: LevelTopic;
  majorId: number;
  major: MajorTopic;
  typeId: number;
  type: DocumentType;
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

export interface Document {
  id: number;
  title: string;
  content?: string;
  summary?: string;
  source?: string;
  author?: string;
  publicationYear?: number;
  uploadedBy: string;
  uploader: User;
  majorId?: number;
  major?: MajorTopic;
  typeId?: number;
  type?: DocumentType;
  documentTypeId?: number;
  documentTypeName?: string;
  documentTypeInfo?: DocumentType;
  tags: Tag[];
  originalName?: string;
  filename?: string;
  filePath?: string;
  path?: string;
  size?: number;
  mimetype?: string;
  description?: string;
  uploadDate?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

export interface RegistrationPeriod {
  id: number;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  pageSize?: number; // Backend dùng pageSize thay vì limit
  search?: string;
}

export interface PaginationResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
  expiresIn?: number;
}

// Additional types for new modules
export interface PlagiarismCheck {
  id: number;
  document_id: number;
  similarity_score: number;
  checked_at: string;
  report_path?: string;
  status: "PENDING" | "CHECKING" | "COMPLETED" | "FAILED";
  document?: Document;
}

export const PlagiarismStatus = {
  PENDING: "PENDING",
  CHECKING: "CHECKING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;

export type PlagiarismStatus =
  (typeof PlagiarismStatus)[keyof typeof PlagiarismStatus];

export interface LoginHistory {
  id: string;
  userId: string;
  ipAddress: string;
  device: string;
  location?: string;
  createdAt: string;
  user?: User;
}

export interface Backup {
  id: string;
  filename: string;
  path: string;
  size: number;
  created_at: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

export type ExportFormat = "excel" | "pdf" | "csv";

export interface ExportOptions {
  format: ExportFormat;
  filters?: Record<string, unknown>;
  columns?: string[];
}
