import React from "react";
import { Form, Input, Button, Card, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { authService } from "../services";
import type { LoginRequest } from "../types";
import { toast } from "react-toastify";
import "./LoginPage.css";

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form] = Form.useForm();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: async (data) => {
      console.log("🎉 Login API response:", data);
      console.log("🔑 Access token:", data.access_token ? `${data.access_token.substring(0, 20)}...` : "NO TOKEN");
      console.log("👤 User data:", data.user);
      console.log("⏰ Expires in:", data.expiresIn, "seconds");
      
      if (!data.access_token) {
        toast.error("Không nhận được token từ server!");
        return;
      }
      
      // Lưu token trước để có thể gọi API
      login(data.access_token, data.user, data.expiresIn);
      
      // Gọi API profile để lấy thông tin đầy đủ bao gồm roles
      try {
        const profileData = await authService.getProfile();
        console.log("📝 Profile data:", profileData);
        
        // Kiểm tra role - chỉ cho phép ADMIN
        const userRoles = profileData?.userRoles || [];
        const hasAdminRole = userRoles.some((userRole: any) => userRole.role?.name === "ADMIN");
        
        if (!hasAdminRole) {
          toast.error("Bạn không có quyền truy cập trang quản trị! Vui lòng đăng nhập bằng tài khoản admin.");
          // Logout nếu không có quyền
          authService.logout();
          return;
        }
        
        // Cập nhật lại user info với dữ liệu đầy đủ
        login(data.access_token, profileData, data.expiresIn);
        toast.success("Đăng nhập thành công!");
        navigate("/admin");
      } catch (error) {
        console.error("Get profile error:", error);
        toast.error("Không thể xác thực thông tin người dùng!");
        authService.logout();
      }
    },
    onError: (error: unknown) => {
      console.error("❌ Login error:", error);
      const errorMessage =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Đăng nhập thất bại!";
      toast.error(errorMessage);
    },
  });

  const onFinish = (values: LoginRequest) => {
    loginMutation.mutate(values);
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <div className="login-header">
          <Title level={2} className="title">
            Admin Panel
          </Title>
          <Text className="subtitle">Hệ thống quản lý đề tài PMQL</Text>
        </div>

        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
          className="login-form"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Nhập email" },
              { type: "email", message: "Email không đúng" },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Nhập email" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[
              { required: true, message: "Nhập mật khẩu" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loginMutation.isPending}
              className="login-submit"
            >
              {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            © 2025 PMQL Admin System. All rights reserved.
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
