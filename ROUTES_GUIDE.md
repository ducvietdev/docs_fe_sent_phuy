# Routes Documentation

## 📚 Tổng quan Routes

Ứng dụng có 2 hệ thống routes riêng biệt: **Admin** và **User**

---

## 👤 User Routes (Người dùng thường)

### Public Routes (Không cần đăng nhập)

| Route | Component | Mô tả |
|-------|-----------|-------|
| `/` | Redirect to `/user/login` | Trang chủ - chuyển đến đăng nhập user |
| `/user/login` | `UserLoginPage` | Trang đăng nhập cho user |

### Protected Routes (Cần đăng nhập)

| Route | Component | Mô tả |
|-------|-----------|-------|
| `/user` | Redirect to `/user/documents` | Root user - chuyển đến tìm kiếm tài liệu |
| `/user/documents` | `UserDocumentsPage` | 🔍 Trang tìm kiếm và tải tài liệu |
| `/user/profile` | `ProfilePage` | 👤 Thông tin cá nhân user |

### Tính năng User
- ✅ Tìm kiếm tài liệu theo tên
- ✅ Lọc theo loại tài liệu
- ✅ Tải tài liệu về máy
- ✅ Xem thông tin chi tiết tài liệu
- ✅ Quản lý profile cá nhân

---

## 🔐 Admin Routes (Quản trị viên)

### Public Routes (Không cần đăng nhập)

| Route | Component | Mô tả |
|-------|-----------|-------|
| `/login` | `LoginPage` | Trang đăng nhập cho admin |

### Protected Routes (Cần đăng nhập)

| Route | Component | Mô tả |
|-------|-----------|-------|
| `/admin` | `DashboardPage` | 📊 Dashboard - thống kê tài liệu |
| `/admin/documents` | `DocumentsManagementPage` | 📝 Quản lý tài liệu |
| `/admin/document-types` | `DocumentTypesManagementPage` | 📑 Quản lý loại tài liệu |
| `/admin/profile` | `ProfilePage` | 👤 Thông tin cá nhân admin |

### Tính năng Admin
- ✅ Dashboard thống kê
- ✅ CRUD tài liệu
- ✅ CRUD loại tài liệu
- ✅ Phê duyệt tài liệu
- ✅ Quản lý profile

---

## 🔄 Authentication Flow

### User Flow
```
1. Truy cập /user/login
2. Nhập email và password
3. Sau khi đăng nhập → /user/documents
4. Có thể:
   - Tìm kiếm tài liệu
   - Lọc theo loại
   - Tải tài liệu về
   - Xem profile (/user/profile)
5. Đăng xuất → quay về /user/login
```

### Admin Flow
```
1. Truy cập /login
2. Nhập email và password
3. Sau khi đăng nhập → /admin (Dashboard)
4. Có thể:
   - Xem thống kê
   - Quản lý tài liệu
   - Quản lý loại tài liệu
   - Xem profile (/admin/profile)
5. Đăng xuất → quay về /login
```

---

## 🛡️ Route Protection

### Protected Route Components

1. **ProtectedRoute**: Bảo vệ admin routes
   - Kiểm tra `isAuthenticated`
   - Nếu chưa đăng nhập → redirect to `/login`

2. **ProtectedUserRoute**: Bảo vệ user routes
   - Kiểm tra `isAuthenticated`
   - Nếu chưa đăng nhập → redirect to `/user/login`

### Public Route Components

1. **PublicRoute**: Admin login
   - Nếu đã đăng nhập → redirect to `/admin`

2. **PublicUserRoute**: User login
   - Nếu đã đăng nhập → redirect to `/user/documents`

---

## 🎨 Layouts

### AdminLayout
- Header với logo và menu
- Sidebar với navigation
- Dành cho admin

### UserLayout
- Header đơn giản
- Menu nằm ngang
- Tập trung vào tra cứu tài liệu
- Dành cho user thường

---

## 📂 File Structure

```
src/
├── config/
│   ├── routes.tsx          # Admin routes config
│   └── userRoutes.tsx      # User routes config
├── layouts/
│   ├── AdminLayout.tsx     # Layout cho admin
│   └── UserLayout.tsx      # Layout cho user
├── pages/
│   ├── LoginPage.tsx       # Admin login
│   ├── UserLoginPage.tsx   # User login
│   ├── DashboardPage.tsx   # Admin dashboard
│   ├── UserDocumentsPage.tsx # User tra cứu tài liệu
│   └── ...
└── App.tsx                 # Main routes configuration
```

---

## 🔗 Quick Links

- **User Login**: http://localhost:5173/user/login
- **Admin Login**: http://localhost:5173/login
- **User Documents**: http://localhost:5173/user/documents (cần đăng nhập)
- **Admin Dashboard**: http://localhost:5173/admin (cần đăng nhập)

---

## 🚀 Development

### Thêm route mới cho User

1. Thêm vào `src/config/userRoutes.tsx`:
```tsx
{
  path: "/user/new-page",
  title: "Trang mới",
  icon: <IconComponent />,
}
```

2. Thêm component trong `src/pages/`

3. Thêm route vào `App.tsx`:
```tsx
<Route path="new-page" element={<NewPage />} />
```

### Thêm route mới cho Admin

1. Thêm vào `src/config/routes.tsx`
2. Thêm component và cập nhật `App.tsx`

---

## ❌ 404 Not Found

Mọi route không khớp sẽ hiển thị `NotFoundPage`
