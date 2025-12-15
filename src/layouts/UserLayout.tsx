import React from "react";
import { Layout, Menu, Dropdown, Avatar, Typography, Drawer, Button } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LogoutOutlined,
  UserOutlined,
  BookOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { useAuthStore } from "../store/authStore";
import { userRoutes } from "../config/routes";
import { authService } from "../services";
import { hasRole } from "../utils/permissions";
import "./UserLayout.css";

const { Header, Content } = Layout;
const { Text } = Typography;

const UserLayout: React.FC = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = useLocation();
  const { user, logout } = useAuthStore();

  // Check if user has USER role, if not redirect to appropriate login
  React.useEffect(() => {
    if (user && !hasRole("USER")) {
      // If user is ADMIN trying to access user routes, redirect to admin
      if (hasRole("ADMIN")) {
        navigate("/dashboard");
        return;
      }
      // Otherwise redirect to user login
      logout();
      navigate("/user/login");
    }
  }, [user, navigate, logout]);

  const handleLogout = async () => {
    try {
      // Call logout API
      await authService.logout();
    } catch (error) {
      console.error("Logout API error:", error);
      // Continue with logout even if API fails
    }
    logout();
    navigate("/user/login"); // User logout -> user login
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Thông tin cá nhân",
      onClick: () => navigate("/user/profile"),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Đăng xuất",
      onClick: handleLogout,
    },
  ];

  // Generate menu items from userRoutes
  const menuItems: MenuProps["items"] = userRoutes.map((route) => ({
    key: route.path,
    icon: route.icon,
    label: route.title,
    onClick: () => {
      navigate(route.path);
      setMobileMenuOpen(false);
    },
  }));

  return (
    <Layout className="user-layout" style={{ minHeight: '100vh', width: '100%' }}>
      <Header className="user-header" style={{ 
        width: '100%', 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        padding: '0 32px'
      }}>
        <div className="user-header-logo" onClick={() => navigate("/user/documents")}>
          <BookOutlined className="user-header-logo-icon" />
          <Text className="user-header-title">
            Tra cứu tài liệu
          </Text>
        </div>

        {/* Mobile menu button */}
        <Button
          className="mobile-menu-btn"
          type="text"
          icon={<MenuOutlined style={{ fontSize: 20 }} />}
          onClick={() => setMobileMenuOpen(true)}
          style={{ display: 'none' }}
        />

        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          className="user-menu"
          items={menuItems}
        />

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <div className="user-dropdown" style={{ cursor: 'pointer' }}>
            <Avatar
              icon={<UserOutlined />}
              src={user?.avatarUrl}
              className="user-dropdown-avatar"
              size="large"
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
              <Text style={{ 
                fontSize: '14px', 
                color: '#262626',
                fontWeight: 600
              }}>
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || "User"}
              </Text>
              <Text style={{ 
                fontSize: '13px', 
                color: '#667eea',
                fontWeight: 500
              }}>
                {user?.email}
              </Text>
            </div>
          </div>
        </Dropdown>
      </Header>

      {/* Mobile drawer */}
      <Drawer
        title="Menu"
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={250}
      >
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Drawer>

      <Content style={{ 
        width: '100%',
        padding: 0,
        paddingTop: 80,
        margin: 0,
        minHeight: '100vh',
        background: '#f0f2f5'
      }}>
        <Outlet />
      </Content>
    </Layout>
  );
};

export default UserLayout;
