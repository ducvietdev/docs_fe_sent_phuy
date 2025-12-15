import { notification } from "antd";

/**
 * Xử lý lỗi API và hiển thị thông báo
 */
export const handleApiError = (error: unknown, defaultMessage = "Có lỗi xảy ra!") => {
  console.error("API Error:", error);

  const apiError = error as { response?: { status?: number; data?: { message?: string } }; message?: string };

  // Xử lý lỗi 403 - Không có quyền
  if (apiError.response?.status === 403) {
    const message = apiError.response?.data?.message || "Bạn không có quyền thực hiện thao tác này!";
    notification.error({
      message: "⛔ Không có quyền truy cập",
      description: message,
      placement: "top",
      duration: 5,
    });
    return;
  }

  // Xử lý lỗi 401 - Chưa đăng nhập
  if (apiError.response?.status === 401) {
    notification.error({
      message: "🔐 Phiên đăng nhập hết hạn",
      description: "Vui lòng đăng nhập lại!",
      placement: "top",
      duration: 3,
    });
    return;
  }

  // Xử lý lỗi 404 - Không tìm thấy
  if (apiError.response?.status === 404) {
    notification.error({
      message: "❌ Không tìm thấy",
      description: apiError.response?.data?.message || "Tài nguyên không tồn tại!",
      placement: "top",
      duration: 3,
    });
    return;
  }

  // Xử lý lỗi 500 - Lỗi server
  if (apiError.response?.status === 500) {
    notification.error({
      message: "⚠️ Lỗi máy chủ",
      description: "Đã xảy ra lỗi máy chủ, vui lòng thử lại sau!",
      placement: "top",
      duration: 3,
    });
    return;
  }

  // Lỗi khác - hiển thị message từ backend hoặc default
  const errorMessage = apiError.response?.data?.message || apiError.message || defaultMessage;
  notification.error({
    message: "Lỗi",
    description: errorMessage,
    placement: "top",
    duration: 3,
  });
};

/**
 * Xử lý lỗi 403 cụ thể
 */
export const handle403Error = (error: unknown) => {
  const apiError = error as { response?: { data?: { message?: string } } };
  const message = apiError.response?.data?.message || "Bạn không có quyền thực hiện thao tác này!";
  notification.error({
    message: "⛔ Không có quyền truy cập",
    description: message,
    placement: "top",
    duration: 5,
  });
};
