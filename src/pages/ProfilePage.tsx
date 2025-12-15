import { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Avatar,
  Spin,
  Descriptions,
  Tag,
} from "antd";
import { toast } from "react-toastify";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { authService } from "../services";
import { useAuthStore } from "../store/authStore";
import type { User } from "../types";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<User | null>(null);
  const { setUser } = useAuthStore();

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await authService.getProfile();
      console.log("Profile data:", data);
      setProfile(data);
      setUser(data);
    } catch (error) {
      console.error("Failed to load profile:", error);
      toast.error("Không thể tải thông tin cá nhân!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '32px',
      maxWidth: 1400,
      margin: '0 auto'
    }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          margin: 0,
          marginBottom: '8px',
          fontSize: '28px',
          fontWeight: 600,
          color: '#262626'
        }}>
          <UserOutlined style={{ marginRight: 12 }} />
          Thông tin cá nhân
        </h1>
        <p style={{
          color: '#8c8c8c',
          fontSize: '14px',
          margin: 0
        }}>
          Quản lý và cập nhật thông tin tài khoản của bạn
        </p>
      </div>

      <Row gutter={[24, 24]}>
          {/* Card thông tin chi tiết */}
          <Col xs={24} lg={12}>
            <Card 
              title="Thông tin chi tiết" 
              className="user-search-card"
              style={{ height: "100%" }}
            >
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <Avatar
                  size={100}
                  src={profile?.avatarUrl}
                  icon={<UserOutlined />}
                  style={{ 
                    marginBottom: 12,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    border: "4px solid rgba(102, 126, 234, 0.2)"
                  }}
                />
                <h2 style={{ margin: "8px 0", fontSize: 20, fontWeight: 600, color: "#262626" }}>
                  {profile?.firstName && profile?.lastName
                    ? `${profile.firstName} ${profile.lastName}`
                    : "Chưa cập nhật tên"}
                </h2>
                <p style={{ color: "#666", marginBottom: 12, fontSize: 15 }}>
                  <MailOutlined style={{ marginRight: 8 }} />
                  {profile?.email}
                </p>
                {profile?.blocked && (
                  <Tag color="red" style={{ borderRadius: 8, padding: "4px 12px" }}>
                    Tài khoản bị khóa
                  </Tag>
                )}
              </div>

              <Descriptions column={1} bordered size="middle">
                <Descriptions.Item
                  label={
                    <>
                      <UserOutlined /> Họ
                    </>
                  }
                >
                  {profile?.firstName || "-"}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <UserOutlined /> Tên
                    </>
                  }
                >
                  {profile?.lastName || "-"}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <MailOutlined /> Email
                    </>
                  }
                >
                  {profile?.email}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <PhoneOutlined /> Số điện thoại
                    </>
                  }
                >
                  {profile?.phoneNumber || "-"}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <SafetyOutlined /> Vai trò
                    </>
                  }
                >
                  {profile?.userRoles && profile.userRoles.length > 0 ? (
                    profile.userRoles.map((ur) => (
                      <Tag key={ur.id} className="user-doc-tag" style={{ marginBottom: 4 }}>
                        {ur.role?.name || "N/A"}
                      </Tag>
                    ))
                  ) : (
                    <Tag style={{ borderRadius: 8 }}>Chưa có vai trò</Tag>
                  )}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <CalendarOutlined /> Ngày tạo
                    </>
                  }
                >
                  {profile?.createdAt
                    ? dayjs(profile.createdAt).format("DD/MM/YYYY HH:mm")
                    : "-"}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <CalendarOutlined /> Cập nhật
                    </>
                  }
                >
                  {profile?.updatedAt
                    ? dayjs(profile.updatedAt).format("DD/MM/YYYY HH:mm")
                    : "-"}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <>
                      <CalendarOutlined /> Đăng nhập lần cuối
                    </>
                  }
                >
                  {profile?.lastLogin
                    ? dayjs(profile.lastLogin).format("DD/MM/YYYY HH:mm:ss")
                    : "-"}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>

          {/* Card thông tin bổ sung */}
          <Col xs={24} lg={12}>
            <Card 
              title="Thông tin bổ sung" 
              className="user-search-card"
              style={{ height: "100%" }}
            >
              <Descriptions column={1} bordered size="middle">
                <Descriptions.Item label="Họ">
                  {profile?.firstName || "-"}
                </Descriptions.Item>
                <Descriptions.Item label="Tên">
                  {profile?.lastName || "-"}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {profile?.email || "-"}
                </Descriptions.Item>
                <Descriptions.Item label="Số điện thoại">
                  {profile?.phoneNumber || "-"}
                </Descriptions.Item>
                <Descriptions.Item label="Trạng thái tài khoản">
                  {profile?.blocked ? (
                    <Tag color="red" style={{ borderRadius: 8, padding: "4px 12px" }}>
                      Đã khóa
                    </Tag>
                  ) : (
                    <Tag color="green" style={{ borderRadius: 8, padding: "4px 12px" }}>
                      Hoạt động
                    </Tag>
                  )}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
        </Row>
    </div>
  );
}