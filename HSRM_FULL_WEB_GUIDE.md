# HSRM Full Web Complete - Hotel Operation and Service Management System

## 1. Nội dung bản hoàn thiện

Bản này hoàn thiện website quản lý khách sạn HSRM theo hướng full-stack:

- Frontend ReactJS + Vite.
- Backend Node.js + Express REST API.
- JWT Authentication.
- RBAC Authorization theo role.
- SQL Server schema đầy đủ.
- Luxury Hotel Management Dashboard UI.
- Mock database mode để demo khi chưa kết nối SQL Server.
- Dockerfile frontend, Dockerfile backend, docker-compose.yml.

## 2. Các role có sẵn

| Role | Username | Password |
|---|---|---|
| Admin | admin1 | admin123 |
| Manager | manager1 | manager123 |
| Receptionist | reception1 | staff123 |
| Customer | customer1 | customer123 |
| Kitchen | kitchen1 | staff123 |
| Housekeeping | housekeeping1 | staff123 |

## 3. Module đã có

- Account/Auth: login, register, JWT, password hash scrypt.
- Room Management: CRUD phòng, loại phòng, trạng thái, tìm kiếm/lọc.
- Booking: tìm phòng trống, đặt phòng, hủy đặt phòng, lịch đặt phòng.
- Check-in: xác nhận khách đến, tạo stay, cập nhật phòng Occupied.
- Service Management: CRUD dịch vụ, đơn dịch vụ, workflow Ordered → Accepted → Preparing/Processing → Completed/Cancelled.
- Billing: hóa đơn, tự tính tiền phòng + dịch vụ, VAT, payment.
- Check-out: kết thúc stay, tạo invoice, chuyển phòng Dirty.
- Housekeeping: Dirty → Cleaning → Available, Maintenance.
- Report: dashboard, revenue, occupancy, room status.
- Audit Logs: xem lịch sử thao tác chính.

## 4. Cách chạy nhanh bằng mock data

```bash
cd Duan
npm install
npm run dev
```

Mở web:

```text
http://localhost:5173
```

Nếu muốn chắc chắn chạy mock data, sửa `server/.env`:

```env
USE_MOCK_DB=true
```

## 5. Cách chạy với SQL Server local

Bước 1: Mở SSMS và chạy file:

```text
server/database/hsrm_full_database_module.sql
```

Bước 2: Sửa `server/.env`:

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

Bước 3: Chạy web:

```bash
npm run dev
```

## 6. Cách chạy Docker

```bash
docker compose up --build
```

Sau khi SQL Server container chạy xong, cần chạy script database vào container bằng SSMS/Azure Data Studio:

- Server: `localhost,1433`
- User: `sa`
- Password: `YourStrong@Passw0rd`
- Script: `server/database/hsrm_full_database_module.sql`

Sau đó mở:

```text
http://localhost:5173
```

## 7. Test nhanh workflow khách sạn

1. Login admin1/admin123.
2. Vào Dashboard kiểm tra tổng phòng, phòng trống, doanh thu.
3. Vào Quản lý phòng kiểm tra 30 phòng.
4. Vào Đặt phòng, chọn ngày nhận/trả, tìm phòng trống.
5. Tạo booking mới.
6. Vào Lịch đặt phòng → Check-in.
7. Vào Dịch vụ → tạo/cập nhật đơn dịch vụ.
8. Vào Lịch đặt phòng → Check-out.
9. Vào Hóa đơn kiểm tra invoice được tạo.
10. Vào Buồng phòng chuyển Dirty → Cleaning → Available.
11. Vào Báo cáo xem thống kê.
12. Vào Audit Logs xem lịch sử thao tác.

## 8. Ghi chú

- Môi trường tạo file không có SQL Server thật, nên đã test bằng mock mode và test frontend build.
- Schema SQL Server đầy đủ đã được chuẩn hóa để chạy trên SSMS.
- Khi demo trên máy cá nhân, nếu gặp lỗi kết nối SQL Server, đổi `USE_MOCK_DB=true` để chạy giao diện trước.
