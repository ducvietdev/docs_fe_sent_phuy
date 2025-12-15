import axios from "axios";
import Cookies from "js-cookie";
import { notification } from "antd";

// Helper function để show notification
const showError403 = (errorMessage: string) => {
  // Đảm bảo notification hiển thị sau khi DOM ready
  setTimeout(() => {
    notification.error({
      message: "⛔ Không có quyền truy cập",
      description: errorMessage,
      placement: "top",
      duration: 5,
      style: {
        marginTop: "80px",
      },
    });
  }, 100);
};

// Tạo instance axios với base config
export const api = axios.create({
  baseURL: "http://localhost:8080", // URL của backend NestJS
  timeout: 10000,
  withCredentials: true, // Enable CORS credentials
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor để thêm token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("admin_token");
    console.log(
      "🔑 Token from cookie:",
      token ? `${token.substring(0, 20)}...` : "NO TOKEN"
    );
    console.log("📡 Request URL:", config.url);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("✅ Authorization header set");
    } else {
      console.log("❌ No token found in cookie");
    }
    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor để xử lý lỗi
api.interceptors.response.use(
  (response) => {
    console.log("✅ Response success:", response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error("❌ Response error:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message,
      data: error.response?.data,
    });

    // Xử lý lỗi 403 Forbidden (Không có quyền)
    if (error.response?.status === 403) {
      console.warn("⚠️ 403 Forbidden - Không có quyền truy cập");
      const errorMessage = error.response?.data?.message || "Bạn không có quyền thực hiện thao tác này!";
      showError403(errorMessage);
    }

    // Chỉ redirect khi 401 từ auth endpoints
    if (error.response?.status === 401) {
      const url = error.config?.url || "";
      console.warn("⚠️ 401 Unauthorized detected");
      
      // Không redirect nếu là update profile của user
      if (url.includes("/users/update-user")) {
        console.warn("⚠️ Update user failed - not redirecting, letting component handle");
        return Promise.reject(error);
      }
      
      // Show notification trước khi redirect
      notification.warning({
        message: "⏰ Phiên đăng nhập đã hết hạn",
        description: "Vui lòng đăng nhập lại để tiếp tục sử dụng.",
        placement: "top",
        duration: 3,
        style: {
          marginTop: "80px",
        },
      });
      
      // Chỉ redirect nếu là auth endpoint hoặc token thực sự invalid
      if (
        url.includes("/auth/") ||
        error.response?.data?.message?.includes("token") ||
        error.response?.data?.message?.includes("Unauthorized")
      ) {
        console.warn("🚪 Redirecting to login...");
        Cookies.remove("admin_token");
        
        // Xác định redirect path dựa vào current path
        const currentPath = window.location.pathname;
        const isUserPath = currentPath.startsWith("/user");
        const redirectPath = isUserPath ? "/user/login" : "/login";
        
        localStorage.removeItem("user");
        
        setTimeout(() => {
          if (window.location.pathname !== redirectPath) {
            window.location.href = redirectPath;
          }
        }, 500);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
