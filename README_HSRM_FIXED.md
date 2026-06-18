# HSRM Hotel Reservation Management - Fixed Version

## Chức năng đã hoàn thiện

- Giao diện đăng nhập/đăng ký chuyên nghiệp.
- Dashboard tổng quan theo số phòng, đặt phòng, doanh thu.
- Tìm phòng trống theo ngày nhận/trả và loại phòng.
- Đặt phòng trực tuyến, lưu vào bảng `Booking`.
- Quản lý khoảng 30 phòng cụ thể: 101-106, 201-206, 301-306, 401-406, 501-506.
- Quản lý trạng thái phòng: Available, Booked, Occupied, Dirty, Maintenance.
- Check-in, check-out, tự động chuyển trạng thái phòng.
- Tạo hóa đơn khi check-out.
- Quản lý danh mục dịch vụ.
- Báo cáo tổng quan và doanh thu.
- Backend Express kết nối SQL Server qua thư viện `mssql`.
- Nếu chưa kết nối được SQL Server, backend vẫn chạy bằng mock data để frontend không bị trắng màn hình.

## Cách chạy database

1. Mở SQL Server Management Studio.
2. Mở file `server/database/hotel_management_setup.sql`.
3. Bấm Execute để tạo database `hotel_management`, bảng và dữ liệu mẫu.

## Cấu hình backend

Mở file `server/.env` và sửa đúng thông tin SQL Server của máy:

```env
PORT=5000
DB_USER=sa
DB_PASSWORD=123456
DB_SERVER=localhost
DB_DATABASE=hotel_management
DB_PORT=1433
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
JWT_SECRET=hotel_management_secret
USE_MOCK_DB=false
```

Nếu SQL Server chưa chạy được, đổi tạm:

```env
USE_MOCK_DB=true
```

## Cách chạy project

Tại thư mục gốc `Duan`:

```bash
npm install
npm run dev
```

Hoặc chạy riêng:

```bash
cd server
npm install
npm run dev
```

Mở terminal khác:

```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000/api/health

## Tài khoản mẫu

| Vai trò | Username | Password |
|---|---|---|
| Admin | admin1 | admin123 |
| Manager | manager1 | manager123 |
| Lễ tân | reception1 | staff123 |
| Khách hàng | customer1 | customer123 |

## Lưu ý

- Nếu đăng nhập thất bại dù đã chạy SQL, kiểm tra `server/.env` và tên database là `hotel_management`.
- Sau khi sửa `.env`, cần tắt server và chạy lại `npm run dev`.
- File SQL đã có 30 phòng cụ thể để test đặt phòng.
