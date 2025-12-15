import { useMemo } from "react";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  isAdmin,
  getCurrentUser,
} from "../utils/permissions";

/**
 * Hook to check permissions in React components
 *
 * @example
 * const { canView, canCreate, canUpdate, canDelete } = usePermission({
 *   view: 'VIEW_USER',
 *   create: 'CREATE_USER',
 *   update: 'UPDATE_USER',
 *   delete: 'DELETE_USER',
 * });
 */
export const usePermission = (permissions: Record<string, string>) => {
  return useMemo(() => {
    const result: Record<string, boolean> = {};
    for (const [key, permission] of Object.entries(permissions)) {
      result[key] = hasPermission(permission);
    }
    return result;
  }, [permissions]);
};

/**
 * Hook to check a single permission
 */
export const useHasPermission = (permission: string): boolean => {
  return useMemo(() => hasPermission(permission), [permission]);
};

/**
 * Hook to check multiple permissions (any)
 */
export const useHasAnyPermission = (permissions: string[]): boolean => {
  return useMemo(() => hasAnyPermission(permissions), [permissions]);
};

/**
 * Hook to check multiple permissions (all)
 */
export const useHasAllPermissions = (permissions: string[]): boolean => {
  return useMemo(() => hasAllPermissions(permissions), [permissions]);
};

/**
 * Hook to check a role
 */
export const useHasRole = (role: string): boolean => {
  return useMemo(() => hasRole(role), [role]);
};

/**
 * Hook to check multiple roles
 */
export const useHasAnyRole = (roles: string[]): boolean => {
  return useMemo(() => hasAnyRole(roles), [roles]);
};

/**
 * Hook to check if user is admin
 */
export const useIsAdmin = (): boolean => {
  return useMemo(() => isAdmin(), []);
};

/**
 * Hook to get current user
 */
export const useCurrentUser = () => {
  return useMemo(() => getCurrentUser(), []);
};

/**
 * Comprehensive permission hook
 */
export const useUserPermissions = () => {
  const user = useMemo(() => getCurrentUser(), []);

  return useMemo(
    () => ({
      user,
      isAdmin: isAdmin(),
      hasPermission: (permission: string) => hasPermission(permission),
      hasAnyPermission: (permissions: string[]) =>
        hasAnyPermission(permissions),
      hasAllPermissions: (permissions: string[]) =>
        hasAllPermissions(permissions),
      hasRole: (role: string) => hasRole(role),
      hasAnyRole: (roles: string[]) => hasAnyRole(roles),
    }),
    [user]
  );
};
