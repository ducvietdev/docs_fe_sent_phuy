import React from "react";
import { Card, Row, Col, Statistic, Typography, Space, Progress } from "antd";
import {
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";

const { Title } = Typography;

const DashboardPage: React.FC = () => {
  // Mock data - trong thực tế sẽ gọi API để lấy thống kê
  const statsData = {
    totalDocuments: 1250,
    approvedDocuments: 980,
    pendingDocuments: 195,
    rejectedDocuments: 75,
    documentsByType: {
      pdf: 850,
      word: 280,
      excel: 120,
    },
  };

  const approvalRate = (statsData.approvedDocuments / statsData.totalDocuments) * 100;

  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>
        Dashboard
      </Title>

      {/* Thống kê tổng quan */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng số tài liệu"
              value={statsData.totalDocuments}
              prefix={<BookOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tài liệu đã duyệt"
              value={statsData.approvedDocuments}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tài liệu chờ duyệt"
              value={statsData.pendingDocuments}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tài liệu bị từ chối"
              value={statsData.rejectedDocuments}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Biểu đồ và thống kê chi tiết */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Trạng thái tài liệu" style={{ height: "100%" }}>
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span>Đã duyệt</span>
                  <span style={{ color: "#52c41a" }}>
                    {statsData.approvedDocuments}
                  </span>
                </div>
                <Progress
                  percent={
                    (statsData.approvedDocuments / statsData.totalDocuments) * 100
                  }
                  strokeColor="#52c41a"
                  showInfo={false}
                />
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span>Chờ duyệt</span>
                  <span style={{ color: "#faad14" }}>
                    {statsData.pendingDocuments}
                  </span>
                </div>
                <Progress
                  percent={
                    (statsData.pendingDocuments / statsData.totalDocuments) * 100
                  }
                  strokeColor="#faad14"
                  showInfo={false}
                />
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span>Từ chối</span>
                  <span style={{ color: "#ff4d4f" }}>
                    {statsData.rejectedDocuments}
                  </span>
                </div>
                <Progress
                  percent={
                    (statsData.rejectedDocuments / statsData.totalDocuments) * 100
                  }
                  strokeColor="#ff4d4f"
                  showInfo={false}
                />
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Hoạt động gần đây" style={{ height: "100%" }}>
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>Tài liệu mới được upload</div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    2 giờ trước
                  </div>
                </div>
                <BookOutlined style={{ color: "#1890ff" }} />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>Tài liệu được duyệt</div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    5 giờ trước
                  </div>
                </div>
                <CheckCircleOutlined style={{ color: "#52c41a" }} />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>
                    Tài liệu PDF được tải lên
                  </div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    1 ngày trước
                  </div>
                </div>
                <FilePdfOutlined style={{ color: "#ff4d4f" }} />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>Loại tài liệu mới được thêm</div>
                  <div style={{ color: "#8c8c8c", fontSize: "12px" }}>
                    2 ngày trước
                  </div>
                </div>
                <FileTextOutlined style={{ color: "#722ed1" }} />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Thống kê nhanh */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Thống kê nhanh">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Tài liệu PDF"
                  value={statsData.documentsByType.pdf}
                  suffix="files"
                />
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Tỷ lệ duyệt"
                  value={approvalRate}
                  precision={1}
                  suffix="%"
                  valueStyle={{
                    color: approvalRate > 70 ? "#52c41a" : "#faad14",
                  }}
                />
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Tài liệu mới tuần này"
                  value={38}
                  suffix="tài liệu"
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
