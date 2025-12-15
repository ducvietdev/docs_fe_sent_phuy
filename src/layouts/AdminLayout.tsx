import React from "react";
import { Layout, Menu, Avatar, Dropdown, Button, theme, Breadcrumb } from "antd";
import type { MenuProps } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { adminRoutes, getBreadcrumbItems, getPageTitle } from "../config/routes";
import type { RouteConfig } from "../config/routes";
import { authService } from "../services";
import { hasPermission } from "../utils/permissions";
import "./AdminLayout.css";

const { Header, Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, setUser, checkTokenExpiry } = useAuthStore();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // Check token expiry periodically
  React.useEffect(() => {
    const interval = setInterval(() => {
      const isValid = checkTokenExpiry();
      if (!isValid) {
        console.warn("🚪 Token expired, logging out...");
        navigate("/login");
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [checkTokenExpiry, navigate]);

  // Load user profile on mount
  React.useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
        } catch (error) {
          console.error("Error loading profile:", error);
        }
      }
    };
    loadProfile();
  }, [user, setUser]);

  // Check if user has ADMIN role, if not redirect to appropriate login
  React.useEffect(() => {
    if (user && !hasPermission("ADMIN_ACCESS")) {
      // If user is USER trying to access admin routes, redirect to user routes
      if (hasPermission("USER_ACCESS")) {
        navigate("/user/documents");
        return;
      }
      // Otherwise redirect to admin login
      logout();
      navigate("/login");
    }
  }, [user, navigate, logout]);

  // Check if mobile on mount
  React.useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Build menu items from route config with permission filtering
  const filterMenuByPermission = (routes: RouteConfig[]) => {
    return routes
      .filter((route) => {
        // If route has permission requirement, check it
        if (route.permission) {
          return hasPermission(route.permission);
        }
        // If route has children, check if any child is accessible
        if (route.children) {
          const accessibleChildren = route.children.filter((child) =>
            child.permission ? hasPermission(child.permission) : true
          );
          return accessibleChildren.length > 0;
        }
        // Routes without permission requirements are always visible
        return true;
      })
      .map((route) => ({
        key: route.path,
        icon: route.icon,
        label: route.title,
        children: route.children
          ? route.children
              .filter((child) =>
                child.permission ? hasPermission(child.permission) : true
              )
              .map((child) => ({
                key: child.path,
                label: child.title,
              }))
          : undefined,
      }));
  };

  const menuItems = filterMenuByPermission(adminRoutes);

  const breadcrumbItems = getBreadcrumbItems(location.pathname);
  const pageTitle = getPageTitle(location.pathname);

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Thông tin cá nhân",
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Đăng xuất",
      danger: true,
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key && !key.includes("master-data")) {
      navigate(key);
      // Close sidebar on mobile after navigation
      if (isMobile) {
        setCollapsed(true);
      }
    }
  };

  const handleUserMenuClick = async ({ key }: { key: string }) => {
    if (key === "logout") {
      try {
        // Call logout API
        await authService.logout();
      } catch (error) {
        console.error("Logout API error:", error);
        // Continue with logout even if API fails
      }
      logout();
      navigate("/login"); // Admin logout -> admin login
    } else if (key === "profile") {
      navigate("/admin/profile");
    }
  };

  return (
    <Layout className="admin-layout">
      {/* Mobile overlay */}
      {isMobile && !collapsed && (
        <div
          className="admin-sider-overlay show"
          onClick={() => setCollapsed(true)}
        />
      )}

      <Sider
        width={200}
        breakpoint="lg"
        collapsedWidth="0"
        collapsed={collapsed}
        onBreakpoint={(broken) => {
          setIsMobile(broken);
          if (broken) {
            setCollapsed(true);
          }
        }}
        className="admin-sider"
        style={{
          overflow: "auto",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 999,
        }}
        trigger={null}
      >
        <div className="admin-sider-logo">PMQL Admin</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>

      <Layout style={{ marginLeft: isMobile || collapsed ? 0 : 200, transition: "margin-left 0.2s", minHeight: "100vh", width: isMobile || collapsed ? "100%" : "calc(100% - 200px)" }}>
        <Header className="admin-header" style={{ background: colorBgContainer }}>
          <div className="admin-header-left">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="admin-menu-toggle"
            />
            <div className="admin-header-title">{pageTitle}</div>
          </div>

          <Dropdown
            menu={{
              items: userMenuItems,
              onClick: handleUserMenuClick,
            }}
            placement="bottomRight"
          >
            <Button type="text" className="admin-user-dropdown">
              <Avatar
                size="small"
                src={user?.avatarUrl}
                icon={<UserOutlined />}
              />
              <span>
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email}
              </span>
            </Button>
          </Dropdown>
        </Header>

        <div className="admin-content-wrapper">
          <Breadcrumb
            className="admin-breadcrumb"
            items={breadcrumbItems.map((item) => ({
              title: item.path ? (
                <a onClick={() => navigate(item.path)}>{item.title}</a>
              ) : (
                item.title
              ),
            }))}
          />
          <Content className="admin-content" style={{ background: colorBgContainer }}>
            <Outlet />
          </Content>
        </div>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
