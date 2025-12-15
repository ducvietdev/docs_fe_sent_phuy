import React, { useState } from "react";
import {
  Card,
  Input,
  Button,
  Tag,
  Space,
  Typography,
  Select,
  Spin,
  Empty,
  List,
  Divider,
} from "antd";
import { toast } from "react-toastify";
import {
  SearchOutlined,
  DownloadOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import type { Document } from "../types";
import { userDocumentsService, adminMasterService } from "../services";

const { Title, Text } = Typography;

const UserDocumentsPage: React.FC = () => {
  const [keyword, setKeyword] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState<number | undefined>(undefined);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  // Fetch document types for filter
  const { data: documentTypesData } = useQuery({
    queryKey: ["document-types"],
    queryFn: () => adminMasterService.getDocumentTypes(),
  });

  const documentTypes = Array.isArray(documentTypesData)
    ? documentTypesData
    : documentTypesData?.data || [];

  // Fetch documents
  const { data: documentsData, isLoading: isLoadingDocuments } = useQuery({
    queryKey: ["user-documents", page, pageSize, keyword, selectedTypeId],
    queryFn: () =>
      userDocumentsService.search({
        page,
        limit: pageSize,
        keyword: keyword || undefined,
        documentTypeId: selectedTypeId || undefined,
      }),
  });

  const handleLoadMore = () => {
    setPage((prev) => prev + 1);
  };

  const handleDownload = async (record: Document) => {
    try {
      setDownloadingId(record.id);
      const response = await userDocumentsService.download(record.id);
      
      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = record.title || `document_${record.id}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("Tải xuống thành công!");
    } catch (error) {
      toast.error("Tải xuống thất bại!");
      console.error("Download error:", error);
    } finally {
      setDownloadingId(null);
    }
  };

  // Documents already filtered by API, no need for client-side filtering
  const filteredDocuments = documentsData?.data || [];
  const totalDocuments = documentsData?.total || 0;
  const hasMore = filteredDocuments.length < totalDocuments;

  return (
    <div style={{ 
      width: '100%',
      minHeight: 'calc(100vh - 80px)',
      background: 'linear-gradient(to bottom, #f0f2f5 0%, #ffffff 100%)',
      padding: '24px 32px'
    }}>
      {/* Header Section */}
      <div style={{ 
        textAlign: 'center',
        marginBottom: 32,
        maxWidth: 800,
        margin: '0 auto 32px'
      }}>
        <Title level={2} style={{ 
          marginBottom: 12,
          fontSize: 36,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          <FileTextOutlined /> Tra cứu tài liệu
        </Title>
        <Text type="secondary" style={{ fontSize: 16 }}>
          Tìm kiếm và tải xuống tài liệu học thuật, nghiên cứu
        </Text>
      </div>

      {/* Search Section */}
      <Card 
        style={{ 
          maxWidth: 1000,
          margin: '0 auto',
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}
      >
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
            size="large"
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
            size="large"
          >
            {documentTypes.map((type: { id: number; name: string }) => (
              <Select.Option key={type.id} value={type.id}>
                {type.name}
              </Select.Option>
            ))}
          </Select>
        </Space>

        <Divider />

        {/* Results Section */}
        <div>
          <Text strong style={{ fontSize: 16, marginBottom: 16, display: 'block' }}>
            {isLoadingDocuments && page === 1 ? "Đang tìm kiếm..." : (
              <>
                Tìm thấy <Text type="danger">{totalDocuments}</Text> tài liệu
                {filteredDocuments.length > 0 && totalDocuments > filteredDocuments.length && (
                  <Text type="secondary"> (hiển thị {filteredDocuments.length})</Text>
                )}
                {keyword && <Text type="secondary"> với từ khóa "{keyword}"</Text>}
                {selectedTypeId && (
                  <Text type="secondary">
                    {" "}trong loại "{documentTypes.find((t: { id: number }) => t.id === selectedTypeId)?.name}"
                  </Text>
                )}
              </>
            )}
          </Text>

          <Spin spinning={isLoadingDocuments}>
            {filteredDocuments.length > 0 ? (
              <List
                dataSource={filteredDocuments}
                renderItem={(doc: Document) => (
                  <List.Item
                    key={doc.id}
                    style={{
                      padding: '16px 20px',
                      borderRadius: 8,
                      marginBottom: 12,
                      background: '#fafafa',
                      border: '1px solid #f0f0f0',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f0f2f5';
                      e.currentTarget.style.borderColor = '#d9d9d9';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#fafafa';
                      e.currentTarget.style.borderColor = '#f0f0f0';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <List.Item.Meta
                      avatar={
                        <FileTextOutlined 
                          style={{ 
                            fontSize: 32,
                            color: '#667eea'
                          }} 
                        />
                      }
                      title={
                        <Space direction="vertical" size={4} style={{ width: '100%' }}>
                          <Text strong style={{ fontSize: 16, color: '#262626' }}>
                            {doc.title}
                          </Text>
                          {doc.originalName && (
                            <Text type="secondary" style={{ fontSize: 13 }}>
                              <FileTextOutlined style={{ marginRight: 4 }} />
                              File: {doc.originalName}
                            </Text>
                          )}
                          <Space size={8} wrap>
                            {doc.author && (
                              <Text type="secondary" style={{ fontSize: 13 }}>
                                Tác giả: {doc.author}
                              </Text>
                            )}
                            {(doc.documentTypeInfo?.name || doc.documentTypeName || doc.type?.name) && (
                              <Tag color="blue" style={{ fontSize: 12 }}>
                                {doc.documentTypeInfo?.name || doc.documentTypeName || doc.type?.name}
                              </Tag>
                            )}
                            {doc.publicationYear && (
                              <Tag color="green" style={{ fontSize: 12 }}>
                                Năm: {doc.publicationYear}
                              </Tag>
                            )}
                          </Space>
                        </Space>
                      }
                    />
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={() => handleDownload(doc)}
                      loading={downloadingId === doc.id}
                      disabled={downloadingId !== null && downloadingId !== doc.id}
                      size="large"
                      style={{
                        borderRadius: 8,
                        height: 40,
                        paddingLeft: 24,
                        paddingRight: 24
                      }}
                    >
                      {downloadingId === doc.id ? "Đang tải..." : "Tải xuống"}
                    </Button>
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                description={
                  keyword || selectedTypeId 
                    ? "Không tìm thấy tài liệu nào phù hợp" 
                    : "Nhập từ khóa để bắt đầu tìm kiếm tài liệu"
                }
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                style={{ padding: '60px 0' }}
              />
            )}
            
            {/* Load More Button */}
            {filteredDocuments.length > 0 && hasMore && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Button
                  type="default"
                  size="large"
                  loading={isLoadingDocuments && page > 1}
                  onClick={handleLoadMore}
                  style={{ minWidth: 160 }}
                >
                  {isLoadingDocuments && page > 1 ? "Đang tải..." : "Xem thêm"}
                </Button>
              </div>
            )}
          </Spin>
        </div>
      </Card>
    </div>
  );
};

export default UserDocumentsPage;

