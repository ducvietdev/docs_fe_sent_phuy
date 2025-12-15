import type { ReactNode } from "react";
import {
  // DashboardOutlined,
  BookOutlined,
  SettingOutlined,
  FileSearchOutlined,
  UserOutlined,
  TeamOutlined,
  // SafetyOutlined,
} from "@ant-design/icons";
import { PERMISSIONS } from "../utils/permissions";

export interface RouteConfig {
  path: string;
  title: string;
  icon?: ReactNode;
  children?: RouteConfig[];
  hideInMenu?: boolean;
  permission?: string; // Permission required to access this route
}

export const adminRoutes: RouteConfig[] = [
  // {
  //   path: "/admin",
  //   title: "Dashboard",
  //   icon: <DashboardOutlined />,
  // },
  {
    path: "/admin/documents",
    title: "Quản lý tài liệu",
    icon: <BookOutlined />,
    permission: PERMISSIONS.VIEW_DOCUMENT,
  },
  {
    path: "users-roles",
    title: "Người dùng & Vai trò",
    icon: <TeamOutlined />,
    children: [
      {
        path: "/admin/users",
        title: "Quản lý người dùng",
        permission: PERMISSIONS.VIEW_USER,
      },
      {
        path: "/admin/roles",
        title: "Quản lý vai trò",
        // permission: PERMISSIONS.VIEW_ROLE,
      },
    ],
  },
  {
    path: "master-data",
    title: "Dữ liệu cơ sở",
    icon: <SettingOutlined />,
    children: [
      {
        path: "/admin/document-types",
        title: "Loại tài liệu",
        permission: PERMISSIONS.VIEW_DOCUMENT_TYPE,
      },
    ],
  },
];

export const userRoutes: RouteConfig[] = [
  {
    path: "/user/documents",
    title: "Tra cứu tài liệu",
    icon: <FileSearchOutlined />,
  },
  {
    path: "/user/profile",
    title: "Thông tin cá nhân",
    icon: <UserOutlined />,
  },
];

// Helper function to get page title from path
export const getPageTitle = (pathname: string): string => {
  const findTitle = (routes: RouteConfig[], path: string): string | null => {
    for (const route of routes) {
      if (route.path === path) {
        return route.title;
      }
      if (route.children) {
        const childTitle = findTitle(route.children, path);
        if (childTitle) return childTitle;
      }
    }
    return null;
  };

  // Check admin routes first
  const adminTitle = findTitle(adminRoutes, pathname);
  if (adminTitle) return adminTitle;
  
  // Then check user routes
  const userTitle = findTitle(userRoutes, pathname);
  if (userTitle) return userTitle;

  return pathname.startsWith("/user") ? "User" : "Admin";
};

// Helper function to get breadcrumb items
export const getBreadcrumbItems = (pathname: string) => {
  // Check if it's user route
  if (pathname.startsWith("/user")) {
    const items = [
      {
        title: "Trang chủ",
        path: "/user/documents",
      },
    ];

    if (pathname !== "/user/documents") {
      const route = userRoutes.find((r) => r.path === pathname);
      if (route) {
        items.push({
          title: route.title,
          path: route.path,
        });
      }
    }

    return items;
  }

  // Admin routes
  const items = [
    {
      title: "Trang chủ",
      path: "/admin",
    },
  ];

  if (pathname !== "/admin") {
    const route = adminRoutes.find((r) => r.path === pathname);
    if (route) {
      items.push({
        title: route.title,
        path: route.path,
      });
    } else {
      // Check in children
      for (const parent of adminRoutes) {
        if (parent.children) {
          const child = parent.children.find((c) => c.path === pathname);
          if (child) {
            items.push({
              title: parent.title,
              path: "",
            });
            items.push({
              title: child.title,
              path: child.path,
            });
            break;
          }
        }
      }
    }
  }

  return items;
};
