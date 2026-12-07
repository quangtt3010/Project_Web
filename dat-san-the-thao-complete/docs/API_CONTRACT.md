# Tài Liệu Thống Nhất API & Mô Hình Dữ Liệu (Nhóm 4 Thành Viên)

> Phiên bản thống nhất tuần 1 cho đề tài **Đặt Sân Thể Thao Online** (React + Node.js + Express + MySQL + JWT).

## 1. Phân công nhiệm vụ
| Thành viên | Phụ trách | Frontend | Backend |
| :--- | :--- | :--- | :--- |
| **TV1 (Trưởng nhóm)** | Người dùng, đăng nhập, JWT, deploy | `/login`, `/register`, `/profile`, `/admin/users`, `AuthContext`, `ProtectedRoute` | `/api/auth/*`, `/api/users/*`, JWT Access/Refresh Middleware, Docker/Deploy |
| **TV2** | Quản lý sân (Admin & Chủ sân) | Trang quản trị thêm/sửa/xóa sân | `/api/courts` CRUD, upload ảnh, validate |
| **TV3** | Đặt sân theo khung giờ | Lịch trống, chọn giờ, giỏ đặt sân (Redux) | `/api/bookings`, kiểm tra trùng giờ |
| **TV4** | Tìm kiếm, lịch sử, thống kê | Bộ lọc, phân trang, lịch sử đặt sân | Lọc/phân trang sân, thống kê doanh thu |

---

## 2. Quy ước chuẩn Response & Authentication

- **Authorization Header:** `Authorization: Bearer <accessToken>`
- **Chuẩn thành công:**
  ```json
  {
    "success": true,
    "message": "Mô tả ngắn gọn",
    "data": {}
  }
  ```
- **Chuẩn lỗi:**
  ```json
  {
    "success": false,
    "message": "Thông báo lỗi tiếng Việt",
    "errors": []
  }
  ```

---

## 3. Danh sách Endpoint của TV1 (Đã triển khai đầy đủ)

### Auth (`/api/auth`)
- `POST /api/auth/register` — Đăng ký tài khoản mới (`full_name`, `email`, `password`, `phone`, `role?`) -> trả về `user`, `accessToken`, `refreshToken`.
- `POST /api/auth/login` — Đăng nhập (`email`, `password`) -> trả về `user`, `accessToken`, `refreshToken`.
- `POST /api/auth/refresh` — Cấp lại `accessToken` mới từ `refreshToken`.
- `POST /api/auth/logout` — Đăng xuất và thu hồi `refreshToken`.
- `GET /api/auth/me` *(JWT)* — Lấy thông tin tài khoản hiện tại.
- `PUT /api/auth/me` *(JWT)* — Cập nhật thông tin cá nhân (`full_name`, `phone`, `address`, `avatar_url`).
- `PUT /api/auth/change-password` *(JWT)* — Đổi mật khẩu (`currentPassword`, `newPassword`).
- `POST /api/auth/become-owner` *(JWT)* — Nâng cấp tài khoản `customer` lên `owner` ("Trở thành chủ sân").

### Users (`/api/users`)
- `GET /api/users` *(JWT, role: `admin`)* — Danh sách người dùng (hỗ trợ `?search=&role=&status=&page=1&limit=10`).
- `GET /api/users/:id` *(JWT, role: `admin` hoặc chính chủ)* — Chi tiết người dùng.
- `POST /api/users` *(JWT, role: `admin`)* — Tạo người dùng mới.
- `PUT /api/users/:id` *(JWT, role: `admin` hoặc chính chủ)* — Cập nhật thông tin (chỉ `admin` được đổi `role`, `status`).
- `PATCH /api/users/:id/status` *(JWT, role: `admin`)* — Khóa / mở khóa tài khoản.
- `DELETE /api/users/:id` *(JWT, role: `admin`)* — Xóa tài khoản.

---

## 4. Hợp đồng tích hợp cho TV2, TV3, TV4

Backend cung cấp sẵn middleware tại `backend/src/middlewares/auth.middleware.js`:
- `authenticateJWT`: Giải mã Bearer JWT, gán `req.user = { id, email, role }`.
- `authorizeRoles(...roles)`: Kiểm tra phân quyền (`authorizeRoles('admin')`, `authorizeRoles('owner', 'admin')`).

Frontend cung cấp sẵn cho các thành viên khác:
- `AuthContext` (`useAuth()`) tại `frontend/src/context/AuthContext.jsx`
- `ProtectedRoute` tại `frontend/src/components/ProtectedRoute.jsx`
- `api` (Axios đã gắn sẵn JWT & auto refresh token) tại `frontend/src/services/api.js`

---

## 5. Danh sách Endpoint của TV2, TV3 & TV4 (Đã tích hợp đầy đủ)

### TV2 — Quản lý sân (`/api/courts`)
- `GET /api/courts` — Lấy danh sách sân (hỗ trợ lọc & phân trang của TV4: `?search=&sportType=&status=&sort=&page=&limit=`).
- `GET /api/courts/:id` — Xem chi tiết một sân.
- `POST /api/courts` — Tạo sân mới.
- `PUT /api/courts/:id` — Cập nhật thông tin sân.
- `DELETE /api/courts/:id` — Xóa sân (trả về `409` nếu còn lịch đặt `Pending`/`Confirmed` từ hôm nay trở đi).

### TV3 — Đặt sân theo khung giờ (`/api/bookings`)
- `GET /api/bookings/available?courtId=&date=` — Lấy danh sách khung giờ `06:00–22:00` và trạng thái trống/đã đặt/bảo trì.
- `POST /api/bookings` — Tạo đơn đặt sân mới (tự động kiểm tra giao thoa khung giờ, trả về `409` nếu bị trùng).
- `PATCH /api/bookings/:id/status` — Cập nhật trạng thái đơn (`Pending`, `Confirmed`, `Completed`, `Cancelled`).

### TV4 — Tìm kiếm, Lịch sử & Thống kê
- `GET /api/bookings/history?userId=&status=&page=1&limit=8` — Tra cứu lịch sử đặt sân có lọc trạng thái và phân trang `{ items, total, page, totalPages }`.
- `PATCH /api/bookings/:id/cancel` — Hủy đơn đặt sân và mở lại khung giờ trống.
- `GET /api/stats/dashboard?range=today|7d|30d|1y` — Thống kê tổng quan (`totalBookings`, `totalCourts`, `totalUsers`, `revenue`, `todayBookings`, `pending`, `revenueSeries`, `bookingsBySport`).
