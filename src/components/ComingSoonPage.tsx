import React from "react";
import { Card, Empty, Button } from "antd";
import { RocketOutlined } from "@ant-design/icons";

interface ComingSoonPageProps {
  title?: string;
  description?: string;
}

const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
  title = "Tính năng đang phát triển",
  description = "Tính năng này đang được phát triển và sẽ sớm ra mắt.",
}) => {
  return (
    <Card>
      <Empty
        image={<RocketOutlined style={{ fontSize: 64, color: "#1890ff" }} />}
        imageStyle={{ height: 80 }}
        description={
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>{title}</h3>
            <p style={{ color: "#666", marginBottom: 16 }}>{description}</p>
          </div>
        }
      >
        <Button type="primary" onClick={() => window.history.back()}>
          Quay lại
        </Button>
      </Empty>
    </Card>
  );
};

export default ComingSoonPage;
