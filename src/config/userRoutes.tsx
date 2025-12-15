import type { ReactNode } from "react";
import {
  FileSearchOutlined,
  UserOutlined,
} from "@ant-design/icons";

export interface UserRouteConfig {
  path: string;
  title: string;
  icon?: ReactNode;
  hideInMenu?: boolean;
}

/**
 * User Routes Configuration
 * Các routes dành cho người dùng thường (không phải admin)
 */
export const userRoutes: UserRouteConfig[] = [
  {
    path: "/user/documents",
    title: "Tìm kiếm tài liệu",
    icon: <FileSearchOutlined />,
  },
  {
    path: "/user/profile",
    title: "Thông tin cá nhân",
    icon: <UserOutlined />,
    hideInMenu: true,
  },
];

/**
 * Public User Routes (không cần đăng nhập)
 */
export const publicUserRoutes: UserRouteConfig[] = [
  {
    path: "/user/login",
    title: "Đăng nhập",
    hideInMenu: true,
  },
];

// Helper function to get page title from path
export const getUserPageTitle = (pathname: string): string => {
  const route = [...userRoutes, ...publicUserRoutes].find(
    (r) => r.path === pathname
  );
  return route?.title || "Tra cứu tài liệu";
};
