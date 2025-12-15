import { useEffect, useState } from "react";
import {
  Table,
  Card,
  Button,
  Space,
  Input,
  Modal,
  Form,
  Popconfirm,
  Tooltip,
  Row,
  Col,
  Statistic,
} from "antd";
import { toast } from "react-toastify";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  FileOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import dayjs from "dayjs";
import { adminMasterService } from "../services/services";
import type { DocumentType } from "../types";
import { PermissionGuard } from "../components/PermissionGuard";
import { usePermission } from "../hooks/usePermission";
import { PERMISSIONS } from "../utils/permissions";
import { handleApiError } from "../utils/errorHandler";

export default function DocumentTypesManagementPage() {
  const [types, setTypes] = useState<DocumentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState<DocumentType | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [form] = Form.useForm();

  // Check permissions
  const permissions = usePermission({
    canView: PERMISSIONS.VIEW_DOCUMENT_TYPE,
    canCreate: PERMISSIONS.CREATE_DOCUMENT_TYPE,
    canUpdate: PERMISSIONS.UPDATE_DOCUMENT_TYPE,
    canDelete: PERMISSIONS.DELETE_DOCUMENT_TYPE,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await adminMasterService.getDocumentTypes({ page: 1, pageSize: 1000 });
      console.log("Document types response:", response);
      setTypes(Array.isArray(response) ? response : response.data || []);
    } catch (error) {
      handleApiError(error, "Không thể tải danh sách loại tài liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: { name: string; description?: string }) => {
    try {
      if (editingType) {
        await adminMasterService.updateDocumentType(editingType.id, values);
        toast.success("Cập nhật loại tài liệu thành công!");
      } else {
        await adminMasterService.createDocumentType(values);
        toast.success("Thêm loại tài liệu thành công!");
      }
      setShowModal(false);
      setEditingType(null);
      form.resetFields();
      loadData();
    } catch (error) {
      handleApiError(error, "Có lỗi xảy ra khi lưu loại tài liệu");
    }
  };

  const handleEdit = (type: DocumentType) => {
    setEditingType(type);
    form.setFieldsValue({
      name: type.name,
      description: type.description,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminMasterService.deleteDocumentType(id);
      toast.success("Xóa loại tài liệu thành công!");
      loadData();
    } catch (error) {
      handleApiError(error, "Có lỗi xảy ra khi xóa loại tài liệu");
    }
  };

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setPage(pagination.current || 1);
    setPageSize(pagination.pageSize || 20);
  };

  const columns: ColumnsType<DocumentType> = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (_: unknown, __: DocumentType, index: number) =>
        (page - 1) * pageSize + index + 1,
    },
    {
      title: "Tên loại tài liệu",
      dataIndex: "name",
      key: "name",
      render: (name: string) => (
        <div style={{ fontWeight: 500 }}>
          <FileOutlined style={{ marginRight: 8, color: "#1890ff" }} />
          {name}
        </div>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      render: (text: string) =>
        text ? (
          <span>{text}</span>
        ) : (
          <span style={{ color: "#999" }}>Chưa có mô tả</span>
        ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 120,
      render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          {permissions.canUpdate && (
            <Tooltip title="Sửa">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              />
            </Tooltip>
          )}
          {permissions.canDelete && (
            <Popconfirm
              title="Bạn có chắc muốn xóa loại tài liệu này?"
              onConfirm={() => handleDelete(record.id)}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Xóa">
                <Button type="text" icon={<DeleteOutlined />} danger />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const filteredTypes = types.filter((type) =>
    type.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>
          📄 Quản lý loại tài liệu
        </h1>
        <PermissionGuard permission={PERMISSIONS.CREATE_DOCUMENT_TYPE}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingType(null);
              form.resetFields();
              setShowModal(true);
            }}
          >
            Thêm loại tài liệu
          </Button>
        </PermissionGuard>
      </div>

      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic
                title="Tổng loại tài liệu"
                value={types.length}
                prefix={<FileOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic
                title="Đang hoạt động"
                value={types.length}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
        </Row>

        <Card>
          <Input
            placeholder="Tìm kiếm loại tài liệu..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ maxWidth: 400 }}
            allowClear
          />
        </Card>

        <Card>
          <Table
            columns={columns}
            dataSource={filteredTypes}
            rowKey="id"
            loading={loading}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: filteredTypes.length,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} của ${total}`,
              pageSizeOptions: ["10", "20", "50", "100"],
            }}
            onChange={handleTableChange}
            scroll={{ x: 800 }}
            bordered
            size="middle"
          />
        </Card>
      </Space>

      <Modal
        title={editingType ? "Sửa loại tài liệu" : "Thêm loại tài liệu"}
        open={showModal}
        onCancel={() => {
          setShowModal(false);
          setEditingType(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên loại tài liệu"
            rules={[{ required: true, message: "Nhập tên loại tài liệu" }]}
          >
            <Input placeholder="VD: Tài liệu tham khảo, Giáo trình..." />
          </Form.Item>

          <Form.Item
            name="description"
            label="Mô tả"
          >
            <Input.TextArea
              rows={4}
              placeholder="Nhập mô tả cho loại tài liệu (tùy chọn)"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Space>
              <Button
                onClick={() => {
                  setShowModal(false);
                  setEditingType(null);
                  form.resetFields();
                }}
              >
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                {editingType ? "Cập nhật" : "Thêm"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

