import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider, message } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Import components
import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";
import LoginPage from "./pages/LoginPage";
import UserLoginPage from "./pages/UserLoginPage";
// import DashboardPage from "./pages/DashboardPage";
import DocumentsManagementPage from "./pages/DocumentsManagementPage";
import DocumentTypesManagementPage from './pages/DocumentTypesManagementPage';
import UsersManagementPage from './pages/UsersManagementPage';
import RolesManagementPage from './pages/RolesManagementPage';
import UserDocumentsPage from "./pages/UserDocumentsPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";
import DocumentTitle from "./components/DocumentTitle";
import { useAuthStore } from "./store/authStore";

// Setup dayjs locale
dayjs.locale("vi");

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Protected User Route Component
const ProtectedUserRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/user/login" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

// Public User Route Component (redirect if authenticated)
const PublicUserRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/user/documents" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
    
    // Config message notification - top right
    message.config({
      top: 24,
      duration: 3,
      maxCount: 3,
      rtl: false,
      prefixCls: 'ant-message',
    });
  }, [initializeAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={viVN}
        theme={{
          token: {
            colorPrimary: "#1890ff",
            borderRadius: 8,
          },
        }}
      >
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <Router>
          <DocumentTitle />
          <Routes>
            {/* Admin Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* User Public Routes */}
            <Route
              path="/user/login"
              element={
                <PublicUserRoute>
                  <UserLoginPage />
                </PublicUserRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              {/* <Route index element={<DashboardPage />} /> */}
              <Route index element={<DocumentsManagementPage />} />
              <Route path="documents" element={<DocumentsManagementPage />} />
              <Route path="document-types" element={<DocumentTypesManagementPage />} />
              <Route path="users" element={<UsersManagementPage />} />
              <Route path="roles" element={<RolesManagementPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Protected User Routes */}
            <Route
              path="/user"
              element={
                <ProtectedUserRoute>
                  <UserLayout />
                </ProtectedUserRoute>
              }
            >
              <Route index element={<Navigate to="/user/documents" replace />} />
              <Route path="documents" element={<UserDocumentsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/user/login" replace />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
