import React from "react";
import { hasPermission, hasAnyPermission, hasRole } from "../utils/permissions";
import { Alert } from "antd";

interface PermissionGuardProps {
  permission?: string;
  permissions?: string[];
  requireAll?: boolean;
  role?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showError?: boolean;
}

/**
 * Component to conditionally render children based on permissions
 *
 * @example
 * // Single permission
 * <PermissionGuard permission="VIEW_USER">
 *   <UserList />
 * </PermissionGuard>
 *
 * // Multiple permissions (any)
 * <PermissionGuard permissions={["VIEW_USER", "CREATE_USER"]}>
 *   <UserList />
 * </PermissionGuard>
 *
 * // Multiple permissions (all required)
 * <PermissionGuard permissions={["VIEW_USER", "UPDATE_USER"]} requireAll>
 *   <UserList />
 * </PermissionGuard>
 *
 * // Role check
 * <PermissionGuard role="ADMIN">
 *   <AdminPanel />
 * </PermissionGuard>
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  permissions,
  requireAll = false,
  role,
  children,
  fallback = null,
  showError = false,
}) => {
  let authorized = false;

  if (role) {
    authorized = hasRole(role);
  } else if (permission) {
    authorized = hasPermission(permission);
  } else if (permissions) {
    if (requireAll) {
      authorized = permissions.every((p) => hasPermission(p));
    } else {
      authorized = hasAnyPermission(permissions);
    }
  } else {
    // No permission specified, allow by default
    authorized = true;
  }

  if (!authorized) {
    if (showError) {
      return (
        <Alert
          message="Không có quyền truy cập"
          description="Bạn không có quyền để xem nội dung này."
          type="error"
          showIcon
        />
      );
    }
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
