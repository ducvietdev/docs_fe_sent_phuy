/**
 * Permission and Role management utilities
 */

export interface UserWithPermissions {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];
  permissions?: string[];
}

/**
 * Get current logged-in user from localStorage
 */
export const getCurrentUser = (): UserWithPermissions | null => {
  try {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch (error) {
    console.error("Error parsing user from localStorage:", error);
    return null;
  }
};

/**
 * Save user to localStorage
 */
export const setCurrentUser = (user: UserWithPermissions | null): void => {
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  } else {
    localStorage.removeItem("user");
  }
};

/**
 * Check if user has a specific permission
 * ADMIN role bypasses all permission checks
 */
export const hasPermission = (permission: string): boolean => {
  const user = getCurrentUser();
  if (!user) return false;

  // ADMIN bypass
  if (user.roles?.includes("ADMIN")) return true;

  return user.permissions?.includes(permission) || false;
};

/**
 * Check if user has any of the specified permissions
 */
export const hasAnyPermission = (permissions: string[]): boolean => {
  return permissions.some((p) => hasPermission(p));
};

/**
 * Check if user has all of the specified permissions
 */
export const hasAllPermissions = (permissions: string[]): boolean => {
  return permissions.every((p) => hasPermission(p));
};

/**
 * Check if user has a specific role
 */
export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  if (!user) return false;
  return user.roles?.includes(role) || false;
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (roles: string[]): boolean => {
  return roles.some((r) => hasRole(r));
};

/**
 * Check if user is admin
 */
export const isAdmin = (): boolean => {
  return hasRole("ADMIN");
};

/**
 * Permission constants
 */
export const PERMISSIONS = {
  // User permissions (for profile management)
  VIEW_USER: "VIEW_USER",
  UPDATE_USER: "UPDATE_USER",
  UPLOAD_AVATAR: "UPLOAD_AVATAR",

  // Document permissions
  VIEW_DOCUMENT: "VIEW_DOCUMENT",
  CREATE_DOCUMENT: "CREATE_DOCUMENT",
  UPDATE_DOCUMENT: "UPDATE_DOCUMENT",
  DELETE_DOCUMENT: "DELETE_DOCUMENT",
  UPLOAD_DOCUMENT: "UPLOAD_DOCUMENT",
  DOWNLOAD_DOCUMENT: "DOWNLOAD_DOCUMENT",
  APPROVE_DOCUMENT: "APPROVE_DOCUMENT",

  // Document Type permissions
  VIEW_DOCUMENT_TYPE: "VIEW_DOCUMENT_TYPE",
  CREATE_DOCUMENT_TYPE: "CREATE_DOCUMENT_TYPE",
  UPDATE_DOCUMENT_TYPE: "UPDATE_DOCUMENT_TYPE",
  DELETE_DOCUMENT_TYPE: "DELETE_DOCUMENT_TYPE",
} as const;

/**
 * Role constants
 */
export const ROLES = {
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
  SUB_ADMIN: "SUB_ADMIN",
  MANAGER: "MANAGER",
  USER: "USER",
  CONTRIBUTOR: "CONTRIBUTOR",
} as const;
