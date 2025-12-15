import api from "./api";
import type {
  User,
  PaginationParams,
  PaginationResponse,
  Topic,
  RegistrationPeriod,
  Unit,
  LevelTopic,
  MajorTopic,
  DocumentType,
  Tag,
} from "../types";

// Auth (admin)
export const adminAuthService = {
  login: async (data: { email: string; password: string }) => {
    const response = await api.post("/auth/login", data);
    const { user } = response.data;

    // Save user info to localStorage (includes roles and permissions from backend)
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    return response.data;
  },
  logout: async () => {
    await api.post("/auth/logout");
    // Clear user info
    localStorage.removeItem("user");
  },
  getProfile: async () => {
    const response = await api.get("/auth/profile");
    const user = response.data;
    // Update user info in localStorage
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
    return response.data;
  },
};

// Users (admin)
export const adminUsersService = {
  listAll: async (
    params?: PaginationParams
  ): Promise<PaginationResponse<User>> => {
    const response = await api.get("/users/list-all-user", { params });
    // backend may return array or pagination; normalize
    if (response.data?.items && response.data?.meta) {
      const { items, meta } = response.data;
      return {
        data: items,
        total: meta.total,
        page: meta.page,
        limit: meta.pageSize,
        totalPages: meta.totalPages,
      };
    }
    return {
      data: response.data || [],
      total: (response.data && response.data.length) || 0,
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      totalPages: 1,
    };
  },

  createUser: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  }) => {
    const response = await api.post("/users/create-user", data);
    return response.data;
  },

  updateUser: async (
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phoneNumber?: string;
    }
  ) => {
    const response = await api.put("/users/update-user", data, {
      params: { userId },
    });
    return response.data;
  },

  deleteUser: async (userId: string) => {
    const response = await api.delete("/users/delete-user", {
      params: { userId },
    });
    return response.data;
  },

  getDetailUser: async (userId: string) => {
    const response = await api.get("/users/detail-user", {
      params: { userId },
    });
    return response.data;
  },

  getUserByEmail: async (email: string) => {
    const response = await api.get("/users/get-user-by-email", {
      params: { email },
    });
    return response.data;
  },

  blockUser: async (userId: string) => {
    const response = await api.patch(`/users/block-user?userId=${userId}`);
    return response.data;
  },

  unblockUser: async (userId: string) => {
    const response = await api.patch(`/users/unblock-user?userId=${userId}`);
    return response.data;
  },

  assignRole: async (userId: string, roleId: string) => {
    const response = await api.post("/users/assign-role", {
      userId,
      roleId,
    });
    return response.data;
  },

  uploadAvatar: async (userId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/users/upload-avatar", formData, {
      params: { userId },
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

// Topics (admin)
export const adminTopicsService = {
  getAll: async (params?: PaginationParams) => {
    const response = await api.get("/topics", { params });
    return response.data;
  },
  getById: async (id: number): Promise<Topic> => {
    const response = await api.get(`/topics/${id}`);
    return response.data;
  },
  update: async (id: number, data: Partial<Topic>) => {
    const response = await api.patch(`/topics/${id}`, data);
    return response.data;
  },
  remove: async (id: number) => {
    const response = await api.delete(`/topics/${id}`);
    return response.data;
  },
};

// Registration Periods (admin)
export const adminRegistrationService = {
  create: async (data: Partial<RegistrationPeriod>) => {
    const response = await api.post("/registration-periods", data);
    return response.data;
  },
  list: async () => {
    const response = await api.get("/registration-periods");
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/registration-periods/${id}`);
    return response.data;
  },
  update: async (id: number, data: Partial<RegistrationPeriod>) => {
    const response = await api.patch(`/registration-periods/${id}`, data);
    return response.data;
  },
  remove: async (id: number) => {
    const response = await api.delete(`/registration-periods/${id}`);
    return response.data;
  },
  isActive: async () => {
    const response = await api.get("/registration-periods/check/active");
    return response.data;
  },
};

// Master data (admin)
export const adminMasterService = {
  // Units
  getUnits: async (params?: PaginationParams) => {
    const response = await api.get("/units/list-all-unit", { params });
    return response.data;
  },
  getTreeUnits: async (params?: PaginationParams) => {
    const response = await api.get("/units/list-tree-unit", { params });
    return response.data;
  },
  createUnit: async (data: Partial<Unit>) => {
    const response = await api.post("/units/create-unit", data);
    return response.data;
  },
  updateUnit: async (unitId: number, data: Partial<Unit>) => {
    const response = await api.put("/units/update-unit", data, {
      params: { unitId },
    });
    return response.data;
  },
  deleteUnit: async (unitId: number) => {
    const response = await api.delete("/units/delete-unit", {
      params: { unitId },
    });
    return response.data;
  },
  deleteAllUnits: async () => {
    const response = await api.delete("/units/delete-all-units");
    return response.data;
  },
  getUnitById: async (unitId: number) => {
    const response = await api.get("/units/detail-unit", {
      params: { unitId },
    });
    return response.data;
  },
  importUnitsFromExcel: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/units/import-from-excel", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  exportUnitsToExcel: async () => {
    const response = await api.get("/units/export-to-excel", {
      responseType: "blob",
    });
    return response.data;
  },

  // Level Topics
  getLevelTopics: async (params?: PaginationParams) => {
    const response = await api.get("/level-topics", { params });
    return response.data;
  },
  createLevelTopic: async (data: Partial<LevelTopic>) => {
    const response = await api.post("/level-topics", data);
    return response.data;
  },
  updateLevelTopic: async (id: number, data: Partial<LevelTopic>) => {
    const response = await api.patch(`/level-topics/${id}`, data);
    return response.data;
  },
  deleteLevelTopic: async (id: number) => {
    const response = await api.delete(`/level-topics/${id}`);
    return response.data;
  },

  // Major Topics
  getMajorTopics: async (params?: PaginationParams) => {
    const response = await api.get("/major-topics", { params });
    return response.data;
  },
  createMajorTopic: async (data: Partial<MajorTopic>) => {
    const response = await api.post("/major-topics", data);
    return response.data;
  },
  updateMajorTopic: async (id: number, data: Partial<MajorTopic>) => {
    const response = await api.patch(`/major-topics/${id}`, data);
    return response.data;
  },
  deleteMajorTopic: async (id: number) => {
    const response = await api.delete(`/major-topics/${id}`);
    return response.data;
  },

  // Document Types
  getDocumentTypes: async (params?: PaginationParams) => {
    const response = await api.get("/document-types", { params });
    return response.data;
  },
  createDocumentType: async (data: Partial<DocumentType>) => {
    const response = await api.post("/document-types", data);
    return response.data;
  },
  updateDocumentType: async (id: number, data: Partial<DocumentType>) => {
    const response = await api.patch(`/document-types/${id}`, data);
    return response.data;
  },
  deleteDocumentType: async (id: number) => {
    const response = await api.delete(`/document-types/${id}`);
    return response.data;
  },

  // Tags
  getTags: async (params?: PaginationParams) => {
    const response = await api.get("/tags", { params });
    return response.data;
  },
  createTag: async (data: Partial<Tag>) => {
    const response = await api.post("/tags", data);
    return response.data;
  },
  updateTag: async (id: number, data: Partial<Tag>) => {
    const response = await api.patch(`/tags/${id}`, data);
    return response.data;
  },
  deleteTag: async (id: number) => {
    const response = await api.delete(`/tags/${id}`);
    return response.data;
  },
};

// Documents (admin)
export const adminDocumentsService = {
  // Get all documents with search and filters
  getAll: async (params?: PaginationParams & {
    keyword?: string;
    documentTypeId?: number;
  }) => {
    const response = await api.get("/documents", { params });
    return response.data;
  },
  
  // Search documents
  search: async (params?: {
    query?: string;
    type?: string;
    author?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }) => {
    const response = await api.get("/documents/search", { params });
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },
  
  // Upload single document
  uploadDocument: async (data: {
    file: File;
    title?: string;
    author?: string;
    typeId?: number;
    documentType?: string;
    description?: string;
  }) => {
    const formData = new FormData();
    formData.append("file", data.file);
    if (data.title) formData.append("title", data.title);
    if (data.author) formData.append("author", data.author);
    if (data.typeId) formData.append("documentTypeId", data.typeId.toString());
    if (data.description) formData.append("description", data.description);
    
    const response = await api.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  
  // Upload multiple documents
  uploadMultiple: async (data: {
    files: File[];
    title?: string;
    author?: string;
    typeId?: number;
    documentType?: string;
    description?: string;
  }) => {
    const formData = new FormData();
    data.files.forEach((file) => formData.append("files", file));
    if (data.title) formData.append("title", data.title);
    if (data.author) formData.append("author", data.author);
    if (data.typeId) formData.append("documentTypeId", data.typeId.toString());
    if (data.description) formData.append("description", data.description);
    
    const response = await api.post("/documents/upload-multiple", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  
  // Update document metadata
  update: async (id: string, data: {
    title?: string;
    author?: string;
    documentTypeId?: number;
    documentType?: string;
    description?: string;
  }) => {
    const updatePayload: {
      title?: string;
      author?: string;
      documentTypeId?: number;
      description?: string;
    } = {};
    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.author !== undefined) updatePayload.author = data.author;
    if (data.documentTypeId !== undefined) updatePayload.documentTypeId = data.documentTypeId;
    if (data.description !== undefined) updatePayload.description = data.description;
    
    const response = await api.put(`/documents/${id}`, updatePayload);
    return response.data;
  },
  
  // Delete single document
  delete: async (id: string) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },
  
  // Delete multiple documents
  deleteMultiple: async (documentIds: string[]) => {
    const response = await api.delete("/documents/multiple/delete", { data: { documentIds } });
    return response.data;
  },
  
  // Delete all documents
  deleteAll: async () => {
    const response = await api.delete("/documents/all/delete");
    return response.data;
  },
  
  // Download document
  download: async (id: string) => {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: "blob",
    });
    return response;
  },
  
  // Get document content
  getContent: async (id: string) => {
    const response = await api.get(`/documents/${id}/content`, {
      responseType: "blob",
    });
    return response.data;
  },
  
  // Legacy methods (keep for compatibility)
  create: async (data: FormData) => {
    const response = await api.post("/documents", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  uploadFiles: async (files: File[], userId: string) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("userId", userId);
    const response = await api.post("/documents/upload-files", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  bulkUpdateFromExcel: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/documents/bulk-update-from-excel", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  moveExpiredTopicsToDocuments: async () => {
    const response = await api.post("/documents/move-expired-topics");
    return response.data;
  },
};

// Roles (admin)
export const adminRolesService = {
  getAll: async (params?: PaginationParams) => {
    const response = await api.get("/roles/list-all-role", { params });
    return response.data;
  },
  getById: async (id: string | number) => {
    const response = await api.get(`/roles/detail-role`, {
      params: { roleId: typeof id === 'string' ? parseInt(id) : id },
    });
    return response.data;
  },
  create: async (data: {
    name: string;
    description?: string;
    is_active?: boolean;
  }) => {
    const response = await api.post("/roles/create-role", data);
    return response.data;
  },
  update: async (
    roleId: string | number,
    data: Partial<{ name: string; description?: string; is_active?: boolean }>
  ) => {
    const response = await api.put(`/roles/update-role/${roleId}`, data, {
      params: { roleId: typeof roleId === 'string' ? parseInt(roleId) : roleId },
    });
    return response.data;
  },
  delete: async (id: string | number) => {
    const response = await api.delete(`/roles/delete-role/${id}`)
    return response.data;
  },
  getActive: async () => {
    const response = await api.get("/roles/active");
    return response.data;
  },
  assignPermissions: async (roleId: string, permissionIds: string[]) => {
    const response = await api.post("/roles/assign-permissions", {
      roleId,
      permissionIds,
    });
    return response.data;
  },
  getRolePermissions: async (roleId: string) => {
    const response = await api.get(`/roles/role-permissions/${roleId}`);
    return response.data;
  },
};

// Permissions (admin)
export const adminPermissionsService = {
  getAll: async (params?: PaginationParams) => {
    const response = await api.get("/permissions/list-all-permission", {
      params,
    });
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/permissions/${id}`);
    return response.data;
  },
  create: async (data: {
    name: string;
    code: string;
    description?: string;
    is_active?: boolean;
  }) => {
    const response = await api.post("/permissions", data);
    return response.data;
  },
  update: async (
    id: number,
    data: Partial<{
      name: string;
      code: string;
      description?: string;
      is_active?: boolean;
    }>
  ) => {
    const response = await api.patch(`/permissions/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/permissions/${id}`);
    return response.data;
  },
  getByRole: async (roleId: number) => {
    const response = await api.get(`/permissions/role/${roleId}`);
    return response.data;
  },
};

// Plagiarism (admin)
export const adminPlagiarismService = {
  getAll: async (params?: PaginationParams) => {
    const response = await api.get("/plagiarism", { params });
    return response.data;
  },
  check: async (documentId: number) => {
    const response = await api.post("/plagiarism/check", {
      document_id: documentId,
    });
    return response.data;
  },
  getByDocument: async (documentId: number) => {
    const response = await api.get(`/plagiarism/document/${documentId}`);
    return response.data;
  },
  getReport: async (id: number) => {
    const response = await api.get(`/plagiarism/${id}/report`, {
      responseType: "blob",
    });
    return response.data;
  },
};

// Login Histories (admin)
export const adminLoginHistoriesService = {
  getAll: async (
    params?: PaginationParams & {
      userId?: string;
      device?: string;
      startDate?: string;
      endDate?: string;
    }
  ) => {
    const response = await api.get("/login-histories/all-login-histories", {
      params,
    });
    return response.data;
  },
  getByUser: async (userId: string) => {
    const response = await api.get(`/login-histories/all-login-histories`, {
      params: { userId },
    });
    return response.data;
  },
  getMyHistory: async () => {
    const response = await api.get("/login-histories/me-login-histories");
    return response.data;
  },
  exportExcel: async () => {
    const response = await api.get(
      "/login-histories/export-login-histories-excel",
      {
        responseType: "blob",
      }
    );
    return response.data;
  },
  deleteAll: async () => {
    const response = await api.delete(
      "/login-histories/delete-all-login-histories"
    );
    return response.data;
  },
  deleteOld: async (days: number = 30) => {
    const response = await api.delete(
      "/login-histories/delete-old-login-histories",
      {
        params: { days },
      }
    );
    return response.data;
  },
  deleteById: async (id: string) => {
    const response = await api.delete(
      `/login-histories/delete-login-history/${id}`
    );
    return response.data;
  },
};

// Exports (admin)
export const adminExportsService = {
  exportTopics: async (
    format: "excel" | "pdf" | "csv",
    filters?: Record<string, unknown>
  ) => {
    const response = await api.post(
      "/exports/topics",
      { format, filters },
      {
        responseType: "blob",
      }
    );
    return response.data;
  },
  exportDocuments: async (
    format: "excel" | "pdf" | "csv",
    filters?: Record<string, unknown>
  ) => {
    const response = await api.post(
      "/exports/documents",
      { format, filters },
      {
        responseType: "blob",
      }
    );
    return response.data;
  },
  exportUsers: async (
    format: "excel" | "pdf" | "csv",
    filters?: Record<string, unknown>
  ) => {
    const response = await api.post(
      "/exports/users",
      { format, filters },
      {
        responseType: "blob",
      }
    );
    return response.data;
  },
  exportData: async (
    entity: string,
    format: "excel" | "pdf" | "csv",
    filters?: Record<string, unknown>
  ) => {
    const response = await api.post(
      "/exports",
      { entity, format, filters },
      {
        responseType: "blob",
      }
    );
    return response.data;
  },
};

// Backup (admin)
export const adminBackupService = {
  createBackup: async () => {
    const response = await api.post("/backup/manual");
    return response.data;
  },
  listBackups: async () => {
    const response = await api.get("/backup/list");
    return response.data;
  },
  restore: async (backupFileName: string) => {
    const response = await api.post("/backup/restore", {
      backupFileName,
    });
    return response.data;
  },
  delete: async (backupFileName: string) => {
    const response = await api.delete("/backup/delete", {
      params: { backupFileName },
    });
    return response.data;
  },
};

// Documents Service (for users - search and download)
export const documentsService = {
  getAll: async (params?: PaginationParams & { typeId?: number }) => {
    const response = await api.get("/documents", { params });
    // Normalize response structure
    if (response.data?.items && response.data?.meta) {
      const { items, meta } = response.data;
      return {
        data: items,
        total: meta.total,
        page: meta.page,
        limit: meta.pageSize,
        totalPages: meta.totalPages,
      };
    }
    return {
      data: response.data || [],
      total: (response.data && response.data.length) || 0,
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      totalPages: 1,
    };
  },

  search: async (params: {
    search?: string;
    typeId?: number;
    page?: number;
    pageSize?: number;
  }) => {
    const response = await api.get("/documents/search", { params });
    return response.data;
  },

  getDocumentTypes: async () => {
    const response = await api.get("/document-types");
    return response.data;
  },

  download: async (id: number) => {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: "blob",
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    
    // Try to get filename from Content-Disposition header
    const contentDisposition = response.headers?.["content-disposition"];
    let fileName = `document_${id}.pdf`;
    if (contentDisposition) {
      const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1].replace(/['"]/g, "");
      }
    }
    
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return response.data;
  },
};

// User Documents Service (for authenticated users)
export const userDocumentsService = {
  // Search documents with filters
  search: async (params?: PaginationParams & { 
    keyword?: string;
    documentTypeId?: number;
    limit?: number;
  }) => {
    const queryParams = {
      page: params?.page || 1,
      limit: params?.limit || params?.pageSize || 10,
      keyword: params?.keyword || undefined,
      documentTypeId: params?.documentTypeId || undefined,
    };
    const response = await api.get("/documents", { params: queryParams });
    // Normalize response structure
    if (response.data?.items && response.data?.meta) {
      const { items, meta } = response.data;
      return {
        data: items,
        total: meta.total,
        page: meta.page,
        limit: meta.pageSize,
        totalPages: meta.totalPages,
      };
    }
    return response.data;
  },

  // Get document by ID
  getById: async (id: number | string) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },

  // Download document
  download: async (id: number | string) => {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: "blob",
    });
    return response;
  },
  
  // Get all documents (for listing)
  getAll: async (params?: PaginationParams & {
    query?: string;
    type?: string;
    author?: string;
  }) => {
    const response = await api.get("/documents", { params });
    if (response.data?.items && response.data?.meta) {
      const { items, meta } = response.data;
      return {
        data: items,
        total: meta.total,
        page: meta.page,
        limit: meta.pageSize,
        totalPages: meta.totalPages,
      };
    }
    return response.data;
  },
};

export default {
  adminAuthService,
  adminUsersService,
  adminTopicsService,
  adminRegistrationService,
  adminMasterService,
  adminDocumentsService,
  adminRolesService,
  adminPermissionsService,
  adminPlagiarismService,
  adminLoginHistoriesService,
  adminExportsService,
  adminBackupService,
  documentsService,
  userDocumentsService,
};
