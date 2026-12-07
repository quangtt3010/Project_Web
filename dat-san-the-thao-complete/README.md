# Hệ Thống Quản Lý & Đặt Sân Thể Thao Online (Bản Gộp Thống Nhất TV1–TV4)

Dự án đã được gộp và chuẩn hóa đầy đủ 4 phân hệ (**TV1**, **TV2**, **TV3**, **TV4**) thành một ứng dụng Fullstack hoàn chỉnh:

- **TV1 (Người dùng & Bảo mật JWT):** Đăng ký, đăng nhập, làm mới token (`/api/auth/*`), quản lý tài khoản (`/api/users/*`), phân quyền `customer` / `owner` / `admin` (`AuthContext`, `ProtectedRoute`).
- **TV2 (Quản lý sân):** Thêm, sửa, xóa sân (`/api/courts`), trạng thái hoạt động/bảo trì, chặn xóa sân đang có lịch đặt sắp tới (`/admin/courts`).
- **TV3 (Đặt sân theo khung giờ):** Xem khung giờ trống theo ngày/sân (`/api/bookings/available`), giỏ đặt sân Redux (`bookingSlice`), kiểm tra chồng lấn khung giờ chống đặt trùng (`/booking`, `/checkout`).
- **TV4 (Tìm kiếm, Lịch sử & Thống kê):** Tìm kiếm từ khóa, lọc theo môn/trạng thái, sắp xếp & phân trang danh sách sân (`/api/courts`), lịch sử đặt sân có phân trang & hủy đơn (`/api/bookings/history`, `/history`), thống kê doanh thu & lượt đặt theo môn (`/api/stats/dashboard`, `/admin/stats`).

## Cách chạy nhanh trên máy

1. Khởi động Backend (Port 5000):

```bash
cd backend
npm install
npm run seed
npm start
```

2. Khởi động Frontend (Port 3002 — mở terminal mới):

```bash
cd frontend
npm install
npm run dev
```

Truy cập `http://localhost:3002`.

## Tài khoản mẫu sau khi chạy `npm run seed`

- **Admin:** `admin@datsan.vn` / `Admin@123`
- **Chủ sân (Owner):** `owner@datsan.vn` / `Owner@123`
- **Khách hàng (Customer):** `customer@datsan.vn` / `Customer@123`

chạy backend
Get-ChildItem -Recurse -Depth 2 -Filter "package.json"
cd "C:\Users\TRUONG PHAT\Desktop\dat-san-the-thao-complete-tv1-tv4\dat-san-the-thao-complete\backend"
npm install
npm run seed
npm start
chạy frontend
cd "C:\Users\TRUONG PHAT\Desktop\dat-san-the-thao-complete-tv1-tv4\dat-san-the-thao-complete\frontend"
npm install
npm run dev
