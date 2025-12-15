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
  Upload,
  Select,
  Tag,
  Typography,
  Tooltip,
} from "antd";
import { toast } from "react-toastify";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UploadOutlined,
  DownloadOutlined,
  FileOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminDocumentsService, adminMasterService } from "../services/services";
import type { Document, DocumentType } from "../types";
import type { UploadFile, RcFile } from "antd/es/upload/interface";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

interface DocumentFormData {
  title: string;
  author: string;
  documentType: string; // ID của loại tài liệu dưới dạng string từ Select
  description?: string;
}

const DocumentsManagementPage: React.FC = () => {
  const [keyword, setKeyword] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState<number | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMultipleUploadOpen, setIsMultipleUploadOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [multipleFileList, setMultipleFileList] = useState<UploadFile[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [form] = Form.useForm<DocumentFormData>();
  const [multipleForm] = Form.useForm<DocumentFormData>();
  const queryClient = useQueryClient();

  // Fetch document types first (needed for search)
  const { data: documentTypesData } = useQuery({
    queryKey: ["documentTypes"],
    queryFn: () => adminMasterService.getDocumentTypes(),
  });

  const documentTypes = Array.isArray(documentTypesData)
    ? documentTypesData
    : documentTypesData?.data || [];

  // Fetch documents
  const { data: documentsData, isLoading } = useQuery({
    queryKey: ["documents", keyword, selectedTypeId, page, pageSize],
    queryFn: () =>
      adminDocumentsService.getAll({
        keyword: keyword || undefined,
        documentTypeId: selectedTypeId || undefined,
        page,
        limit: pageSize,
      }),
  });

  const documents = documentsData?.data || [];

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async ({
      file,
      data,
    }: {
      file: RcFile;
      data: { title: string; author: string; description?: string; typeId?: number };
    }) => {
      return adminDocumentsService.uploadDocument({
        file,
        ...data,
      });
    },
    onSuccess: () => {
      toast.success("Tải lên tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      handleCloseModal();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Tải lên tài liệu thất bại!"
      );
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<DocumentFormData>;
    }) => {
      // Map documentType (string ID) to documentTypeId (number) for backend
      const updateData: {
        title?: string;
        author?: string;
        description?: string;
        documentTypeId?: number;
      } = {
        title: data.title,
        author: data.author,
        description: data.description,
      };
      
      if (data.documentType !== undefined) {
        updateData.documentTypeId = parseInt(data.documentType);
      }
      
      return adminDocumentsService.update(id, updateData);
    },
    onSuccess: () => {
      toast.success("Cập nhật tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      handleCloseModal();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Cập nhật tài liệu thất bại!"
      );
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminDocumentsService.delete(id),
    onSuccess: () => {
      toast.success("Xóa tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Xóa tài liệu thất bại!");
    },
  });

  // Delete multiple mutation
  const deleteMultipleMutation = useMutation({
    mutationFn: (ids: string[]) => adminDocumentsService.deleteMultiple(ids),
    onSuccess: () => {
      toast.success("Xóa nhiều tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setSelectedRowKeys([]);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Xóa nhiều tài liệu thất bại!"
      );
    },
  });

  // Delete all mutation
  const deleteAllMutation = useMutation({
    mutationFn: () => adminDocumentsService.deleteAll(),
    onSuccess: () => {
      toast.success("Xóa tất cả tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setSelectedRowKeys([]);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Xóa tất cả tài liệu thất bại!"
      );
    },
  });

  // Upload multiple mutation
  const uploadMultipleMutation = useMutation({
    mutationFn: async ({
      files,
      data,
    }: {
      files: RcFile[];
      data: { title?: string; author?: string; description?: string; typeId?: number };
    }) => {
      return adminDocumentsService.uploadMultiple({
        files,
        ...data,
      });
    },
    onSuccess: () => {
      toast.success("Tải lên nhiều tài liệu thành công!");
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      handleCloseMultipleUpload();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Tải lên nhiều tài liệu thất bại!"
      );
    },
  });

  const handleOpenModal = (doc?: Document) => {
    if (doc) {
      setEditingDocument(doc);
      const typeId = doc.documentTypeId || doc.typeId;
      form.setFieldsValue({
        title: doc.title,
        author: doc.author || "",
        documentType: typeId?.toString() || undefined,
        description: doc.description || doc.summary || "",
      });
      setFileList([]);
    } else {
      setEditingDocument(null);
      form.resetFields();
      setFileList([]);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDocument(null);
    form.resetFields();
    setFileList([]);
  };

  const handleCloseMultipleUpload = () => {
    setIsMultipleUploadOpen(false);
    multipleForm.resetFields();
    setMultipleFileList([]);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (editingDocument) {
        // Update existing document
        updateMutation.mutate({
          id: editingDocument.id.toString(),
          data: values,
        });
      } else {
        // Upload new document
        if (fileList.length === 0) {
          toast.error("Vui lòng chọn file tài liệu!");
          return;
        }
        uploadMutation.mutate({
          file: fileList[0].originFileObj as RcFile,
          data: {
            title: values.title,
            author: values.author,
            description: values.description,
            typeId: values.documentType ? parseInt(values.documentType) : undefined,
          },
        });
      }
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleMultipleUploadSubmit = async () => {
    try {
      const values = await multipleForm.validateFields();

      if (multipleFileList.length === 0) {
        toast.error("Vui lòng chọn ít nhất một file!");
        return;
      }

      uploadMultipleMutation.mutate({
        files: multipleFileList.map((f) => f.originFileObj as RcFile),
        data: {
          title: values.title,
          author: values.author,
          description: values.description,
          typeId: values.documentType ? parseInt(values.documentType) : undefined,
        },
      });
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id.toString());
  };

  const handleDeleteMultiple = () => {
    if (selectedRowKeys.length === 0) {
      toast.warning("Vui lòng chọn tài liệu cần xóa!");
      return;
    }
    deleteMultipleMutation.mutate(
      selectedRowKeys.map((key) => key.toString())
    );
  };

  const handleDeleteAll = () => {
    deleteAllMutation.mutate();
  };

  const handleDownload = async (doc: Document) => {
    try {
      setDownloadingId(doc.id);
      const response = await adminDocumentsService.download(doc.id.toString());
      
      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.title || `document_${doc.id}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("Tải xuống thành công!");
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Tải xuống tài liệu thất bại!"
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const beforeUpload = (file: RcFile) => {
    const isValidType =
      file.type === "application/pdf" ||
      file.type === "application/msword" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.type === "application/vnd.ms-excel" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    if (!isValidType) {
      toast.error("Chỉ được upload file PDF, DOC, DOCX, XLS, XLSX!");
      return false;
    }

    const isLt50M = file.size / 1024 / 1024 < 50;
    if (!isLt50M) {
      toast.error("File phải nhỏ hơn 50MB!");
      return false;
    }

    return false; // Prevent auto upload
  };

  const columns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      render: (_: unknown, __: Document, index: number) => index + 1,
    },
    {
      title: "Tiêu đề",
      dataIndex: "title",
      key: "title",
      width: 250,
      render: (text: string) => (
        <Space>
          <FileOutlined style={{ color: "#1890ff" }} />
          <span style={{ fontWeight: 500 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: "Tên file",
      dataIndex: "originalName",
      key: "originalName",
      width: 180,
      ellipsis: true,
      render: (originalName: string) => originalName || <span style={{ color: "#999" }}>-</span>,
    },
    {
      title: "Tác giả",
      dataIndex: "author",
      key: "author",
      width: 150,
    },
    {
      title: "Loại tài liệu",
      key: "documentTypeName",
      width: 150,
      render: (_: unknown, record: Document) => {
        // Priority: documentTypeInfo.name > documentTypeName > type.name > lookup by typeId/documentTypeId
        const typeName = 
          record.documentTypeInfo?.name || 
          record.documentTypeName ||
          record.type?.name;
        
        if (typeName) {
          return <Tag color="blue">{typeName}</Tag>;
        }
        
        // Fallback: lookup by ID
        const typeId = record.documentTypeId || record.typeId;
        if (typeId) {
          const docType = documentTypes.find(
            (dt: DocumentType) => dt.id === typeId
          );
          if (docType) {
            return <Tag color="blue">{docType.name}</Tag>;
          }
        }
        
        return <span style={{ color: "#999" }}>-</span>;
      },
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
      title: "Ngày tải lên",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 120,
      align: "center" as const,
      fixed: "right" as const,
      render: (_: unknown, record: Document) => (
        <Space size="small">
          <Tooltip title="Tải xuống">
            <Button
              type="text"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(record)}
              loading={downloadingId === record.id}
              disabled={downloadingId !== null && downloadingId !== record.id}
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa tài liệu"
            description="Bạn có chắc chắn muốn xóa tài liệu này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
          >
            <Tooltip title="Xóa">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                loading={deleteMutation.isPending}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  return (
    <div style={{ padding: "24px" }}>
      <Card>
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <Title level={3} style={{ margin: 0 }}>
            Quản lý tài liệu
          </Title>
          <Space wrap>
            {selectedRowKeys.length > 0 && (
              <Popconfirm
                title="Xóa nhiều tài liệu"
                description={`Bạn có chắc chắn muốn xóa ${selectedRowKeys.length} tài liệu?`}
                onConfirm={handleDeleteMultiple}
                okText="Xóa"
                cancelText="Hủy"
                okButtonProps={{ danger: true, loading: deleteMultipleMutation.isPending }}
              >
                <Button 
                  danger 
                  icon={<DeleteOutlined />}
                  loading={deleteMultipleMutation.isPending}
                >
                  Xóa {selectedRowKeys.length} tài liệu
                </Button>
              </Popconfirm>
            )}
            <Popconfirm
              title="Xóa tất cả tài liệu"
              description="Bạn có chắc chắn muốn xóa TẤT CẢ tài liệu? Hành động này không thể hoàn tác!"
              onConfirm={handleDeleteAll}
              okText="Xóa tất cả"
              cancelText="Hủy"
              okButtonProps={{ danger: true, loading: deleteAllMutation.isPending }}
            >
              <Button 
                danger
                loading={deleteAllMutation.isPending}
              >
                Xóa tất cả
              </Button>
            </Popconfirm>
            <Button
              type="default"
              icon={<UploadOutlined />}
              onClick={() => setIsMultipleUploadOpen(true)}
            >
              Tải lên nhiều file
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
            >
              Tải lên tài liệu
            </Button>
          </Space>
        </div>

        <Space style={{ marginBottom: 16, width: "100%" }} size="middle" wrap>
          <Input
            placeholder="Tìm kiếm tài liệu (tiêu đề, tác giả, mô tả, tên file)..."
            prefix={<SearchOutlined />}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            style={{ width: 450 }}
            allowClear
          />
          <Select
            placeholder="Lọc theo loại tài liệu"
            value={selectedTypeId}
            onChange={(value) => {
              setSelectedTypeId(value);
              setPage(1);
            }}
            style={{ width: 220 }}
            allowClear
          >
            {documentTypes.map((type: DocumentType) => (
              <Option key={type.id} value={type.id}>
                {type.name}
              </Option>
            ))}
          </Select>
        </Space>

        <Table
          columns={columns}
          dataSource={documents}
          rowKey="id"
          loading={isLoading}
          rowSelection={rowSelection}
          scroll={{ x: 1400 }}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: documentsData?.total || documents.length,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} tài liệu`,
            onChange: (newPage, newPageSize) => {
              setPage(newPage);
              if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setPage(1);
              }
            },
          }}
        />
      </Card>

      <Modal
        title={editingDocument ? "Chỉnh sửa tài liệu" : "Tải lên tài liệu mới"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={handleCloseModal}
        okText={editingDocument ? "Cập nhật" : "Tải lên"}
        cancelText="Hủy"
        confirmLoading={uploadMutation.isPending || updateMutation.isPending}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          {!editingDocument && (
            <Form.Item
              label="File tài liệu"
              required
              help="Chỉ hỗ trợ PDF, DOC, DOCX, XLS, XLSX (tối đa 50MB)"
            >
              <Upload
                fileList={fileList}
                onChange={({ fileList }) => setFileList(fileList)}
                beforeUpload={beforeUpload}
                maxCount={1}
                accept=".pdf,.doc,.docx,.xls,.xlsx"
              >
                <Button icon={<UploadOutlined />}>Chọn file</Button>
              </Upload>
            </Form.Item>
          )}

          <Form.Item
            name="title"
            label="Tiêu đề"
            rules={[{ required: true, message: "Vui lòng nhập tiêu đề!" }]}
          >
            <Input placeholder="Nhập tiêu đề tài liệu" />
          </Form.Item>

          <Form.Item
            name="author"
            label="Tác giả"
            rules={[{ required: true, message: "Vui lòng nhập tác giả!" }]}
          >
            <Input placeholder="Nhập tên tác giả" />
          </Form.Item>

          <Form.Item
            name="documentType"
            label="Loại tài liệu"
            rules={[
              { required: true, message: "Vui lòng chọn loại tài liệu!" },
            ]}
          >
            <Select placeholder="Chọn loại tài liệu">
              {documentTypes.map((type: DocumentType) => (
                <Option key={type.id} value={type.id.toString()}>
                  {type.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea
              rows={4}
              placeholder="Nhập mô tả tài liệu (tùy chọn)"
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Upload Multiple Files */}
      <Modal
        title="Tải lên nhiều tài liệu"
        open={isMultipleUploadOpen}
        onOk={handleMultipleUploadSubmit}
        onCancel={handleCloseMultipleUpload}
        okText="Tải lên"
        cancelText="Hủy"
        confirmLoading={uploadMultipleMutation.isPending}
        width={600}
      >
        <Form form={multipleForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            label="Chọn nhiều file"
            required
            help="Chọn nhiều file cùng lúc. Chỉ hỗ trợ PDF, DOC, DOCX, XLS, XLSX (tối đa 50MB/file)"
          >
            <Upload
              fileList={multipleFileList}
              onChange={({ fileList }) => setMultipleFileList(fileList)}
              beforeUpload={beforeUpload}
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx"
            >
              <Button icon={<UploadOutlined />}>Chọn nhiều file</Button>
            </Upload>
          </Form.Item>

          <Form.Item
            name="title"
            label="Tiêu đề chung"
            help="Tiêu đề này sẽ áp dụng cho tất cả file (có thể sửa từng file sau)"
          >
            <Input placeholder="Nhập tiêu đề chung (tùy chọn)" />
          </Form.Item>

          <Form.Item
            name="author"
            label="Tác giả chung"
            help="Tác giả này sẽ áp dụng cho tất cả file"
          >
            <Input placeholder="Nhập tên tác giả (tùy chọn)" />
          </Form.Item>

          <Form.Item
            name="documentType"
            label="Loại tài liệu chung"
            help="Loại này sẽ áp dụng cho tất cả file"
          >
            <Select placeholder="Chọn loại tài liệu (tùy chọn)" allowClear>
              {documentTypes.map((type: DocumentType) => (
                <Option key={type.id} value={type.id.toString()}>
                  {type.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="Mô tả chung"
            help="Mô tả này sẽ áp dụng cho tất cả file"
          >
            <Input.TextArea
              rows={3}
              placeholder="Nhập mô tả chung (tùy chọn)"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DocumentsManagementPage;

