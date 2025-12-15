import React, { useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Modal,
  Form,
  Popconfirm,
  Tag,
  Typography,
  Avatar,
  Tooltip,
  Select,
} from "antd";
import { toast } from "react-toastify";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UserOutlined,
  LockOutlined,
  UnlockOutlined,
//   TeamOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminUsersService, adminRolesService } from "../services/services";
import type { User, Role } from "../types";

const { Title } = Typography;

interface UserFormData {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

const UsersManagementPage: React.FC = () => {
  const [searchText, setSearchText] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [assigningUser, setAssigningUser] = useState<User | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | undefined>();
  const [form] = Form.useForm<UserFormData>();
  const queryClient = useQueryClient();

  // Fetch users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => adminUsersService.listAll(),
  });

  const users = usersData?.data || [];

  // Fetch roles
  const { data: rolesData } = useQuery({
    queryKey: ["roles"],
    queryFn: () => adminRolesService.getAll(),
  });

  const roles = rolesData || [];

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (values: UserFormData) => {
      if (editingUser) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...updateData } = values;
        return adminUsersService.updateUser(editingUser.id, updateData);
      }
      // Tạo user mới - Backend sẽ tự động gán role USER
      return adminUsersService.createUser(values as Required<UserFormData>);
    },
    onSuccess: () => {
      toast.success(
        editingUser
          ? "Cập nhật người dùng thành công!"
          : "Tạo người dùng thành công!"
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
      handleCloseModal();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message ||
          `${editingUser ? "Cập nhật" : "Tạo"} người dùng thất bại!`
      );
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (userId: string) => adminUsersService.deleteUser(userId),
    onSuccess: () => {
      toast.success("Xóa người dùng thành công!");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Xóa người dùng thất bại!"
      );
    },
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminUsersService.assignRole(userId, roleId),
    onSuccess: () => {
      toast.success("Gán vai trò thành công!");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      handleCloseRoleModal();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Gán vai trò thất bại!");
    },
  });

  // Block/Unblock mutation
  const blockMutation = useMutation({
    mutationFn: ({ userId }: { userId: string; isBlocked: boolean }) => 
      adminUsersService.blockUser(userId),
    onSuccess: (_, variables) => {
      toast.success(
        variables.isBlocked 
          ? "Mở khóa tài khoản thành công!" 
          : "Khóa tài khoản thành công!"
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Cập nhật trạng thái thất bại!"
      );
    },
  });

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      form.setFieldsValue({
        email: user.email,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber,
      });
    } else {
      setEditingUser(null);
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

//   const handleOpenRoleModal = (user: User) => {
//     setAssigningUser(user);
//     setSelectedRoleId(user.userRoles?.[0]?.role?.id);
//     setIsRoleModalOpen(true);
//   };

  const handleCloseRoleModal = () => {
    setIsRoleModalOpen(false);
    setAssigningUser(null);
    setSelectedRoleId(undefined);
  };

  const handleAssignRole = () => {
    if (!assigningUser || !selectedRoleId) {
      toast.warning("Vui lòng chọn vai trò!");
      return;
    }
    assignRoleMutation.mutate({
      userId: assigningUser.id,
      roleId: selectedRoleId,
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      saveMutation.mutate(values);
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleDelete = (userId: string) => {
    deleteMutation.mutate(userId);
  };

  const handleBlockUser = (userId: string, isBlocked: boolean) => {
    blockMutation.mutate({ userId, isBlocked });
  };

  // Filter users by search text
  const filteredUsers = users.filter(
    (user: User) =>
      user.email.toLowerCase().includes(searchText.toLowerCase()) ||
      user.firstName?.toLowerCase().includes(searchText.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchText.toLowerCase()) ||
      user.phoneNumber?.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      render: (_: unknown, __: User, index: number) => index + 1,
    },
    {
      title: "Người dùng",
      key: "user",
      width: 250,
      render: (_: unknown, record: User) => (
        <Space>
          <Avatar
            src={record.avatarUrl}
            icon={!record.avatarUrl && <UserOutlined />}
          />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.firstName} {record.lastName}
            </div>
            <div style={{ fontSize: 12, color: "#666" }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      render: (text: string) => text || <span style={{ color: "#999" }}>-</span>,
    },
    {
      title: "Vai trò",
      key: "roles",
      render: (_: unknown, record: User) => (
        <>
          {record.userRoles && record.userRoles.length > 0 ? (
            record.userRoles.map((ur) => (
              <Tag key={ur.id} color="blue" style={{ marginBottom: 4 }}>
                {ur.role?.name || "N/A"}
              </Tag>
            ))
          ) : (
            <Tag>Chưa có vai trò</Tag>
          )}
        </>
      ),
    },
    {
      title: "Trạng thái",
      key: "blocked",
      width: 120,
      render: (_: unknown, record: User) => (
        <Tag color={record.blocked ? "red" : "green"}>
          {record.blocked ? "Đã khóa" : "Hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date: string) => new Date(date).toLocaleString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 140,
      align: "center" as const,
      fixed: "right" as const,
      render: (_: unknown, record: User) => (
        <Space size="small">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          </Tooltip>
          {/* <Tooltip title="Gán vai trò">
            <Button
              type="text"
              icon={<TeamOutlined />}
              onClick={() => handleOpenRoleModal(record)}
              style={{ color: "#1890ff" }}
            />
          </Tooltip> */}
          <Tooltip title={record.blocked ? "Mở khóa tài khoản" : "Khóa tài khoản"}>
            <Button
              type="text"
              icon={record.blocked ? <UnlockOutlined /> : <LockOutlined />}
              onClick={() => handleBlockUser(record.id, record.blocked || false)}
              style={{ color: record.blocked ? "#52c41a" : "#faad14" }}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa người dùng"
            description="Bạn có chắc chắn muốn xóa người dùng này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
      <div style={{ padding: "24px" }}>
        <Card>
          <div
            style={{
              marginBottom: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title level={3} style={{ margin: 0 }}>
              Quản lý người dùng
            </Title>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
            >
              Thêm người dùng
            </Button>
          </div>

          <Input
            placeholder="Tìm kiếm người dùng..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ marginBottom: 16, maxWidth: 400 }}
            allowClear
          />

          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            loading={isLoading}
            scroll={{ x: 1200 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng ${total} người dùng`,
            }}
          />
        </Card>

        <Modal
          title={editingUser ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}
          open={isModalOpen}
          onOk={handleSubmit}
          onCancel={handleCloseModal}
          okText={editingUser ? "Cập nhật" : "Tạo mới"}
          cancelText="Hủy"
          confirmLoading={saveMutation.isPending}
          width={600}
        >
          <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Vui lòng nhập email!" },
                { type: "email", message: "Email không hợp lệ!" },
              ]}
            >
              <Input
                placeholder="Nhập email"
                disabled={!!editingUser}
                prefix={<UserOutlined />}
              />
            </Form.Item>

            {!editingUser && (
              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu!" },
                  { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự!" },
                ]}
              >
                <Input.Password
                  placeholder="Nhập mật khẩu"
                  prefix={<LockOutlined />}
                />
              </Form.Item>
            )}

            <Form.Item
              name="firstName"
              label="Họ"
              rules={[{ required: true, message: "Vui lòng nhập họ!" }]}
            >
              <Input placeholder="Nhập họ" />
            </Form.Item>

            <Form.Item
              name="lastName"
              label="Tên"
              rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
            >
              <Input placeholder="Nhập tên" />
            </Form.Item>

            <Form.Item name="phoneNumber" label="Số điện thoại">
              <Input placeholder="Nhập số điện thoại (tùy chọn)" />
            </Form.Item>
          </Form>
        </Modal>

        {/* Modal gán vai trò */}
        <Modal
          title="Gán vai trò cho người dùng"
          open={isRoleModalOpen}
          onOk={handleAssignRole}
          onCancel={handleCloseRoleModal}
          okText="Gán vai trò"
          cancelText="Hủy"
          confirmLoading={assignRoleMutation.isPending}
        >
          {assigningUser && (
            <div style={{ marginBottom: 16 }}>
              <p>
                <strong>Người dùng:</strong> {assigningUser.firstName}{" "}
                {assigningUser.lastName} ({assigningUser.email})
              </p>
              <p>
                <strong>Vai trò hiện tại:</strong>{" "}
                {assigningUser.userRoles?.[0]?.role?.name || "Chưa có vai trò"}
              </p>
            </div>
          )}
          <Select
            style={{ width: "100%" }}
            placeholder="Chọn vai trò"
            value={selectedRoleId}
            onChange={setSelectedRoleId}
            showSearch
            optionFilterProp="children"
          >
            {roles.map((role: Role) => (
              <Select.Option key={role.id} value={role.id}>
                {role.name}
              </Select.Option>
            ))}
          </Select>
        </Modal>
      </div>
  );
};

export default UsersManagementPage;
