import React, { useState } from "react";
import {
  Table,
//   Button,
  Input,
//   Space,
  Card,
  Modal,
  Form,
//   Popconfirm,
  Tag,
  Typography,
//   Tooltip,
} from "antd";
import { toast } from "react-toastify";
import {
//   EditOutlined,
//   DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminRolesService } from "../services/services";
import type { Role } from "../types";
const { Title } = Typography;

interface RoleFormData {
  name: string;
  description?: string;
}

const RolesManagementPage: React.FC = () => {
  const [searchText, setSearchText] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form] = Form.useForm<RoleFormData>();
  const queryClient = useQueryClient();

  // Fetch roles
  const { data: rolesData, isLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: () => adminRolesService.getAll(),
  });

  const roles = Array.isArray(rolesData) ? rolesData : rolesData?.data || [];

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (values: RoleFormData) => {
      if (editingRole) {
        return adminRolesService.update(editingRole.id, values);
      }
      return adminRolesService.create(values);
    },
    onSuccess: () => {
      toast.success(
        editingRole ? "Cập nhật vai trò thành công!" : "Tạo vai trò thành công!"
      );
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      handleCloseModal();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message ||
          `${editingRole ? "Cập nhật" : "Tạo"} vai trò thất bại!`
      );
    },
  });

  // Delete mutation
//   const deleteMutation = useMutation({
//     mutationFn: (id: string) => adminRolesService.delete(id),
//     onSuccess: () => {
//       message.success("Xóa vai trò thành công!");
//       queryClient.invalidateQueries({ queryKey: ["roles"] });
//     },
//     onError: (error: unknown) => {
//       const err = error as { response?: { data?: { message?: string } } };
//       message.error(
//         err.response?.data?.message || "Xóa vai trò thất bại!"
//       );
//     },
//   });

//   const handleOpenModal = (role?: Role) => {
//     if (role) {
//       setEditingRole(role);
//       form.setFieldsValue({
//         name: role.name,
//         description: role.description,
//       });
//     } else {
//       setEditingRole(null);
//       form.resetFields();
//     }
//     setIsModalOpen(true);
//   };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      saveMutation.mutate(values);
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

//   const handleDelete = (id: string) => {
//     deleteMutation.mutate(id);
//   };

  // Filter roles by search text
  const filteredRoles = roles.filter(
    (role: Role) =>
      role.name.toLowerCase().includes(searchText.toLowerCase()) ||
      role.description?.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      render: (_: unknown, __: Role, index: number) => index + 1,
    },
    {
      title: "Tên vai trò",
      dataIndex: "name",
      key: "name",
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      render: (text: string) => text || <span style={{ color: "#999" }}>Chưa có mô tả</span>,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date: string) => new Date(date).toLocaleString("vi-VN"),
    },
    // {
    //   title: "Thao tác",
    //   key: "action",
    //   width: 100,
    //   align: "center" as const,
    // //   render: (_: unknown, record: Role) => (
    // //     <Space size="small">
    // //       <Tooltip title="Chỉnh sửa">
    // //         <Button
    // //           type="text"
    // //           icon={<EditOutlined />}
    // //           onClick={() => handleOpenModal(record)}
    // //           loading={saveMutation.isPending}
    // //         />
    // //       </Tooltip>
    // //       <Popconfirm
    // //         title="Xóa vai trò"
    // //         description="Bạn có chắc chắn muốn xóa vai trò này?"
    // //         onConfirm={() => handleDelete(record.id)}
    // //         okText="Xóa"
    // //         cancelText="Hủy"
    // //         okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
    // //       >
    // //         <Tooltip title="Xóa">
    // //           <Button
    // //             type="text"
    // //             danger
    // //             icon={<DeleteOutlined />}
    // //             loading={deleteMutation.isPending}
    // //           />
    // //         </Tooltip>
    // //       </Popconfirm>
    // //     </Space>
    // //   ),
    // },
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
              Quản lý vai trò
            </Title>
            {/* <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
            >
              Thêm vai trò
            </Button> */}

          </div>

          <Input
            placeholder="Tìm kiếm vai trò..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ marginBottom: 16, maxWidth: 400 }}
            allowClear
          />

          <Table
            columns={columns}
            dataSource={filteredRoles}
            rowKey="id"
            loading={isLoading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng ${total} vai trò`,
            }}
          />
        </Card>

        <Modal
          title={editingRole ? "Chỉnh sửa vai trò" : "Thêm vai trò mới"}
          open={isModalOpen}
          onOk={handleSubmit}
          onCancel={handleCloseModal}
          okText={editingRole ? "Cập nhật" : "Tạo mới"}
          cancelText="Hủy"
          confirmLoading={saveMutation.isPending}
        >
          <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
            <Form.Item
              name="name"
              label="Tên vai trò"
              rules={[
                { required: true, message: "Vui lòng nhập tên vai trò!" },
                { min: 2, message: "Tên vai trò phải có ít nhất 2 ký tự!" },
              ]}
            >
              <Input placeholder="Nhập tên vai trò" />
            </Form.Item>

            <Form.Item name="description" label="Mô tả">
              <Input.TextArea
                rows={4}
                placeholder="Nhập mô tả vai trò (tùy chọn)"
              />
            </Form.Item>
          </Form>
        </Modal>
      </div>
  );
};

export default RolesManagementPage;
