# Permission System Documentation

## Cách sử dụng hệ thống phân quyền trong Admin Frontend

### 1. Cấu trúc

```
src/
├── utils/
│   └── permissions.ts          # Permission utilities & constants
├── hooks/
│   └── usePermission.ts        # React hooks for permissions
├── components/
│   └── PermissionGuard.tsx     # Component để bảo vệ UI
└── pages/
    └── UsersManagementPageExample.tsx  # Ví dụ sử dụng
```

### 2. Các công cụ có sẵn

#### A. Utility Functions (`utils/permissions.ts`)

```typescript
import {
  hasPermission,
  hasRole,
  PERMISSIONS,
  ROLES,
} from "@/utils/permissions";

// Kiểm tra permission
if (hasPermission(PERMISSIONS.VIEW_USER)) {
  // User có quyền VIEW_USER
}

// Kiểm tra role
if (hasRole(ROLES.ADMIN)) {
  // User là ADMIN
}

// Kiểm tra admin
if (isAdmin()) {
  // User là admin (bypass tất cả permissions)
}
```

#### B. React Hooks (`hooks/usePermission.ts`)

```typescript
import {
  usePermission,
  useHasPermission,
  useIsAdmin,
} from "@/hooks/usePermission";

// Hook kiểm tra nhiều permissions
const { canView, canCreate, canUpdate } = usePermission({
  canView: PERMISSIONS.VIEW_USER,
  canCreate: PERMISSIONS.CREATE_USER,
  canUpdate: PERMISSIONS.UPDATE_USER,
});

// Hook kiểm tra single permission
const canDelete = useHasPermission(PERMISSIONS.DELETE_USER);

// Hook kiểm tra admin
const isAdmin = useIsAdmin();
```

#### C. React Component (`components/PermissionGuard.tsx`)

```typescript
import { PermissionGuard } from '@/components/PermissionGuard';
import { PERMISSIONS } from '@/utils/permissions';

// Ẩn/hiện component theo permission
<PermissionGuard permission={PERMISSIONS.CREATE_USER}>
  <Button>Tạo mới</Button>
</PermissionGuard>

// Hiển thị lỗi nếu không có quyền
<PermissionGuard permission={PERMISSIONS.VIEW_USER} showError>
  <UserTable />
</PermissionGuard>

// Custom fallback
<PermissionGuard
  permission={PERMISSIONS.UPDATE_USER}
  fallback={<div>Bạn không có quyền chỉnh sửa</div>}
>
  <EditForm />
</PermissionGuard>
```

### 3. Danh sách Permissions

Backend hỗ trợ các permissions sau:

#### User Management

- `VIEW_USER` - Xem danh sách user
- `CREATE_USER` - Tạo user mới
- `UPDATE_USER` - Cập nhật user
- `DELETE_USER` - Xóa user
- `BLOCK_USER` - Chặn user
- `ASSIGN_ROLE` - Gán role cho user

#### Unit Management

- `VIEW_UNIT` - Xem đơn vị
- `CREATE_UNIT` - Tạo đơn vị
- `UPDATE_UNIT` - Cập nhật đơn vị
- `DELETE_UNIT` - Xóa đơn vị
- `DELETE_ALL_UNITS` - Xóa tất cả đơn vị
- `IMPORT_UNIT` - Import đơn vị

#### Role Management

- `VIEW_ROLE` - Xem role
- `CREATE_ROLE` - Tạo role
- `UPDATE_ROLE` - Cập nhật role
- `DELETE_ROLE` - Xóa role

#### Document Management

- `VIEW_DOCUMENT` - Xem tài liệu
- `CREATE_DOCUMENT` - Tạo tài liệu
- `UPDATE_DOCUMENT` - Cập nhật tài liệu
- `DELETE_DOCUMENT` - Xóa tài liệu
- `APPROVE_DOCUMENT` - Duyệt tài liệu

#### Other

- `VIEW_LOGIN_HISTORY` - Xem lịch sử đăng nhập
- `DELETE_LOGIN_HISTORY` - Xóa lịch sử đăng nhập
- `VIEW_PLAGIARISM` - Xem kiểm tra đạo văn
- `MANAGE_BACKUP` - Quản lý backup
- `EXPORT_DATA` - Export dữ liệu

### 4. Ví dụ sử dụng trong Page

```typescript
import React, { useEffect, useState } from "react";
import { Button, Table } from "antd";
import { PermissionGuard } from "@/components/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/utils/permissions";

export const MyPage: React.FC = () => {
  const [data, setData] = useState([]);

  // Kiểm tra permissions
  const permissions = usePermission({
    canView: PERMISSIONS.VIEW_USER,
    canCreate: PERMISSIONS.CREATE_USER,
    canUpdate: PERMISSIONS.UPDATE_USER,
    canDelete: PERMISSIONS.DELETE_USER,
  });

  useEffect(() => {
    // Chỉ load data nếu có quyền VIEW
    if (permissions.canView) {
      loadData();
    }
  }, [permissions.canView]);

  return (
    <PermissionGuard permission={PERMISSIONS.VIEW_USER} showError>
      <div>
        {/* Chỉ hiện nút Create nếu có quyền */}
        {permissions.canCreate && (
          <Button onClick={handleCreate}>Tạo mới</Button>
        )}

        <Table
          dataSource={data}
          columns={[
            // ... columns
            {
              title: "Actions",
              render: (_, record) => (
                <>
                  {/* Conditional buttons */}
                  {permissions.canUpdate && (
                    <Button onClick={() => handleEdit(record)}>Sửa</Button>
                  )}

                  {permissions.canDelete && (
                    <Button onClick={() => handleDelete(record)}>Xóa</Button>
                  )}
                </>
              ),
            },
          ]}
        />
      </div>
    </PermissionGuard>
  );
};
```

### 5. Flow hoạt động

1. **Login**: Backend trả về user object có `roles` và `permissions`

   ```json
   {
     "accessToken": "...",
     "user": {
       "id": "123",
       "email": "admin@example.com",
       "roles": ["ADMIN"],
       "permissions": ["VIEW_USER", "CREATE_USER", ...]
     }
   }
   ```

2. **Lưu trữ**: `authService.login()` tự động lưu user vào `localStorage`

3. **Kiểm tra**: Các components/hooks đọc từ localStorage và check permissions

4. **ADMIN bypass**: User có role `ADMIN` tự động có tất cả permissions

### 6. Best Practices

1. **Luôn kiểm tra quyền ở cả Frontend và Backend**

   - Frontend: UX tốt hơn (ẩn/hiện buttons)
   - Backend: Bảo mật thực sự

2. **Sử dụng PermissionGuard cho toàn bộ page**

   ```typescript
   <PermissionGuard permission={PERMISSIONS.VIEW_USER} showError>
     <UserManagementPage />
   </PermissionGuard>
   ```

3. **Sử dụng hooks cho logic phức tạp**

   ```typescript
   const { canCreate, canUpdate } = usePermission({
     canCreate: PERMISSIONS.CREATE_USER,
     canUpdate: PERMISSIONS.UPDATE_USER,
   });
   ```

4. **Sử dụng inline check cho buttons đơn giản**
   ```typescript
   {
     hasPermission(PERMISSIONS.DELETE_USER) && (
       <Button onClick={handleDelete}>Xóa</Button>
     );
   }
   ```

### 7. Testing

Test permission system:

```typescript
// Mock user with permissions
localStorage.setItem(
  "user",
  JSON.stringify({
    id: "1",
    email: "test@example.com",
    roles: ["USER"],
    permissions: ["VIEW_USER", "CREATE_USER"],
  })
);

// Test
console.log(hasPermission("VIEW_USER")); // true
console.log(hasPermission("DELETE_USER")); // false
console.log(isAdmin()); // false

// Mock admin
localStorage.setItem(
  "user",
  JSON.stringify({
    id: "1",
    email: "admin@example.com",
    roles: ["ADMIN"],
    permissions: [],
  })
);

console.log(hasPermission("DELETE_USER")); // true (ADMIN bypass)
console.log(isAdmin()); // true
```

---

## Hướng dẫn áp dụng từng bước cho các Pages

### BƯỚC 1: Import các dependencies cần thiết

```tsx
import { PermissionGuard } from "../components/PermissionGuard";
import { usePermission } from "../hooks/usePermission";
import { PERMISSIONS } from "../utils/permissions";
```

### BƯỚC 2: Check permissions trong component

```tsx
export default function YourPage() {
  // ... existing state

  // Check permissions
  const permissions = usePermission({
    canView: PERMISSIONS.VIEW_XXX,        // Xem danh sách
    canCreate: PERMISSIONS.CREATE_XXX,     // Tạo mới
    canUpdate: PERMISSIONS.UPDATE_XXX,     // Cập nhật
    canDelete: PERMISSIONS.DELETE_XXX,     // Xóa
    // Thêm các permissions khác nếu cần
  });

  // ... existing code
}
```

### BƯỚC 3: Wrap buttons với permission check

#### ✅ CÁCH 1: Sử dụng PermissionGuard component (Recommended)

```tsx
<PermissionGuard permission={PERMISSIONS.CREATE_USER}>
  <Button type="primary" onClick={handleCreate}>
    Tạo mới
  </Button>
</PermissionGuard>
```

#### ✅ CÁCH 2: Sử dụng conditional rendering

```tsx
{permissions.canCreate && (
  <Button type="primary" onClick={handleCreate}>
    Tạo mới
  </Button>
)}
```

#### ✅ CÁCH 3: Trong Table columns

```tsx
{
  title: "Thao tác",
  key: "actions",
  render: (_, record) => (
    <Space>
      {permissions.canUpdate && (
        <Button onClick={() => handleEdit(record)}>Sửa</Button>
      )}
      
      {permissions.canDelete && (
        <Popconfirm onConfirm={() => handleDelete(record.id)}>
          <Button danger>Xóa</Button>
        </Popconfirm>
      )}
    </Space>
  ),
}
```

### BƯỚC 4: Wrap toàn bộ page (Nên làm)

```tsx
export default function YourPage() {
  // ... code

  return (
    <PermissionGuard permission={PERMISSIONS.VIEW_XXX} showError>
      <div>
        {/* Page content */}
      </div>
    </PermissionGuard>
  );
}
```

---

## Danh sách Permissions cần áp dụng cho từng Page

### 1. UsersManagementPage

```tsx
const userPermissions = {
  canView: PERMISSIONS.VIEW_USER,
  canCreate: PERMISSIONS.CREATE_USER,
  canUpdate: PERMISSIONS.UPDATE_USER,
  canDelete: PERMISSIONS.DELETE_USER,
  canBlock: PERMISSIONS.BLOCK_USER,
  canAssignRole: PERMISSIONS.ASSIGN_ROLE,
};
```

**Áp dụng:**
- Wrap page: `VIEW_USER`
- Nút "Thêm người dùng": `CREATE_USER`
- Nút "Sửa": `UPDATE_USER`
- Nút "Xóa": `DELETE_USER`
- Nút "Khóa": `BLOCK_USER`
- Nút "Cập nhật avatar": `UPDATE_USER`

### 2. RolesManagementPage

```tsx
const rolePermissions = {
  canView: PERMISSIONS.VIEW_ROLE,
  canCreate: PERMISSIONS.CREATE_ROLE,
  canUpdate: PERMISSIONS.UPDATE_ROLE,
  canDelete: PERMISSIONS.DELETE_ROLE,
};
```

**Áp dụng:**
- Wrap page: `VIEW_ROLE`
- Nút "Tạo role": `CREATE_ROLE`
- Nút "Sửa": `UPDATE_ROLE`
- Nút "Xóa": `DELETE_ROLE`

### 3. DocumentsManagementPage ✅ Đã cập nhật

```tsx
const documentPermissions = {
  canView: PERMISSIONS.VIEW_DOCUMENT,
  canApprove: PERMISSIONS.APPROVE_DOCUMENT,
  canDelete: PERMISSIONS.DELETE_DOCUMENT,
};
```

**Áp dụng:**
- Wrap page: `VIEW_DOCUMENT`
- Nút "Duyệt": `APPROVE_DOCUMENT`
- Nút "Xóa": `DELETE_DOCUMENT`

### 4. LoginHistoriesPage ✅ Đã cập nhật

```tsx
// Sử dụng PermissionGuard trực tiếp
<PermissionGuard permission={PERMISSIONS.VIEW_LOGIN_HISTORY}>
  {/* Page content */}
</PermissionGuard>

<PermissionGuard permission={PERMISSIONS.DELETE_LOGIN_HISTORY}>
  <Button danger onClick={handleDeleteOld}>Xóa lịch sử cũ</Button>
</PermissionGuard>

<PermissionGuard permission={PERMISSIONS.EXPORT_DATA}>
  <Button type="primary" onClick={handleExport}>Xuất Excel</Button>
</PermissionGuard>
```

### 5. TopicsManagementPage

```tsx
const topicPermissions = {
  canView: PERMISSIONS.VIEW_TOPIC,
  canCreate: PERMISSIONS.CREATE_TOPIC,
  canUpdate: PERMISSIONS.UPDATE_TOPIC,
  canDelete: PERMISSIONS.DELETE_TOPIC,
  canApprove: PERMISSIONS.APPROVE_TOPIC,
};
```

### 6. PlagiarismManagementPage

```tsx
const plagiarismPermissions = {
  canView: PERMISSIONS.VIEW_PLAGIARISM,
};
```

### 7. BackupManagementPage

```tsx
const backupPermissions = {
  canManage: PERMISSIONS.MANAGE_BACKUP,
};
```

**Áp dụng:**
- Wrap page: `MANAGE_BACKUP`
- Nút "Tạo backup": `MANAGE_BACKUP`
- Nút "Khôi phục": `MANAGE_BACKUP`

### 8. ExportsPage

```tsx
const exportPermissions = {
  canExport: PERMISSIONS.EXPORT_DATA,
};
```

---

## Ví dụ hoàn chỉnh: RolesManagementPage

### Before (Không có permission)

```tsx
export default function RolesManagementPage() {
  return (
    <div>
      <Button onClick={handleCreate}>Tạo role</Button>
      <Table 
        columns={[
          {
            title: "Actions",
            render: (_, record) => (
              <>
                <Button onClick={() => handleEdit(record)}>Sửa</Button>
                <Button onClick={() => handleDelete(record)}>Xóa</Button>
              </>
            )
          }
        ]}
      />
    </div>
  );
}
```

### After (Có permission)

```tsx
import { PermissionGuard } from "../components/PermissionGuard";
import { usePermission } from "../hooks/usePermission";
import { PERMISSIONS } from "../utils/permissions";

export default function RolesManagementPage() {
  const permissions = usePermission({
    canView: PERMISSIONS.VIEW_ROLE,
    canCreate: PERMISSIONS.CREATE_ROLE,
    canUpdate: PERMISSIONS.UPDATE_ROLE,
    canDelete: PERMISSIONS.DELETE_ROLE,
  });

  return (
    <PermissionGuard permission={PERMISSIONS.VIEW_ROLE} showError>
      <div>
        <PermissionGuard permission={PERMISSIONS.CREATE_ROLE}>
          <Button onClick={handleCreate}>Tạo role</Button>
        </PermissionGuard>
        
        <Table 
          columns={[
            {
              title: "Actions",
              render: (_, record) => (
                <Space>
                  {permissions.canUpdate && (
                    <Button onClick={() => handleEdit(record)}>Sửa</Button>
                  )}
                  {permissions.canDelete && (
                    <Popconfirm onConfirm={() => handleDelete(record)}>
                      <Button danger>Xóa</Button>
                    </Popconfirm>
                  )}
                </Space>
              )
            }
          ]}
        />
      </div>
    </PermissionGuard>
  );
}
```

---

## Lưu ý quan trọng khi áp dụng

### 1. ADMIN role tự động có tất cả permissions
- Hook `usePermission` và component `PermissionGuard` tự động bypass check cho ADMIN
- ADMIN có thể thực hiện mọi thao tác mà không cần check permissions

### 2. UX tốt hơn với frontend check
- Backend đã có guards bảo vệ APIs
- Frontend check giúp ẩn buttons/features user không có quyền
- Tránh hiển thị buttons rồi báo lỗi khi click

### 3. Không disable, chỉ ẩn hoàn toàn
- ❌ Không làm: `<Button disabled={!permissions.canCreate}>`
- ✅ Nên làm: `{permissions.canCreate && <Button />}`
- Lý do: User không cần thấy buttons họ không thể dùng

### 4. Wrap toàn bộ page với PermissionGuard
- Luôn wrap toàn page content với PermissionGuard để check quyền VIEW
- Nếu không có quyền VIEW, redirect hoặc hiển thị error
- Sử dụng prop `showError={true}` để hiển thị thông báo lỗi

### 5. Backend vẫn là lớp bảo vệ cuối cùng
- Frontend check chỉ là UX improvement
- Backend guards/decorators vẫn validate mọi request
- Không tin tưởng hoàn toàn frontend validation

---

## Checklist áp dụng Permission cho 1 Page

- [ ] Import PermissionGuard, usePermission, PERMISSIONS
- [ ] Xác định permissions cần thiết cho page
- [ ] Wrap toàn bộ page với PermissionGuard + VIEW permission
- [ ] Wrap hoặc conditionally render các buttons:
  - [ ] Create button
  - [ ] Edit button
  - [ ] Delete button  
  - [ ] Export button
  - [ ] Các actions khác
- [ ] Test với user có các roles khác nhau
- [ ] Test với ADMIN role (phải thấy tất cả)
- [ ] Verify backend vẫn block unauthorized requests

---

## Kết luận

Permission system giúp:
- ✅ Cải thiện UX bằng cách ẩn features không có quyền
- ✅ Giảm lỗi khi user thử thực hiện actions không được phép
- ✅ Phân quyền rõ ràng theo roles
- ✅ Tự động bypass cho ADMIN
- ✅ Tách biệt logic UI và business logic

