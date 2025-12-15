import React from "react";
import { Form, Input, Button, Card, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { authService } from "../services";
import type { LoginRequest } from "../types";
import { toast } from "react-toastify";
import "../pages/LoginPage.css";

const { Title, Text } = Typography;

const UserLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form] = Form.useForm();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: async (data) => {
      console.log("🎉 Login API response:", data);
      if (!data.access_token) {
        toast.error("Không nhận được token từ server!");
        return;
      }
      
      // Kiểm tra tài khoản bị khóa
      if (data.user?.blocked) {
        toast.error("Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên!");
        return;
      }
      
      // Lưu token trước
      login(data.access_token, data.user, data.expiresIn);
      
      // Gọi API profile để lấy thông tin đầy đủ
      try {
        const profileData = await authService.getProfile();
        console.log("📝 Profile data:", profileData);
        // Cập nhật lại user info với dữ liệu đầy đủ từ profile
        login(data.access_token, profileData, data.expiresIn);
        toast.success("Đăng nhập thành công!");
        navigate("/user/documents");
      } catch (error) {
        console.error("Get profile error:", error);
        // Vẫn cho phép login với data ban đầu nếu không lấy được profile
        toast.success("Đăng nhập thành công!");
        navigate("/user/documents");
      }
    },
    onError: (error: unknown) => {
      console.error("Login error:", error);
      const err = error as { response?: { data?: { message?: string } } };
      
      // Kiểm tra nếu là lỗi tài khoản bị khóa từ backend
      if (err.response?.data?.message?.includes("blocked") || 
          err.response?.data?.message?.includes("khóa")) {
        toast.error("Đăng nhập thất bại. Tài khoản của bạn đã bị khóa!");
      } else {
        const errorMessage = err.response?.data?.message || "Đăng nhập thất bại!";
        toast.error(errorMessage);
      }
    },
  });

  const onFinish = (values: LoginRequest) => {
    loginMutation.mutate(values);
  };

  return (
    <div className="login-container">
      <Card className="login-card" style={{ maxWidth: 450 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Title level={2} style={{ marginBottom: 8 }}>
            Tra cứu tài liệu
          </Title>
          <Text type="secondary">Đăng nhập để tra cứu và tải tài liệu</Text>
        </div>

        <Form
          form={form}
          name="user_login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          layout="vertical"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email!" },
              { type: "email", message: "Email không hợp lệ!" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="example@email.com"
            />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loginMutation.isPending}
              block
              size="large"
              style={{ marginTop: 8 }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Dành cho quản trị?{" "}
            <a href="/login" style={{ fontWeight: 500 }}>
              Đăng nhập quản trị
            </a>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default UserLoginPage;
