# HSRM Professional Review & Improvement Report

## 1. Phân tích

Dự án HSRM là website quản lý khách sạn gồm React frontend, Express backend và SQL Server. Hệ thống có các chức năng cốt lõi: đăng nhập, đặt phòng, quản lý phòng, dịch vụ, hóa đơn và báo cáo. Source ban đầu có nền tảng tốt nhưng nhiều màn hình còn ở mức demo, backend chưa đủ API nghiệp vụ, dữ liệu phòng ít và bảo mật đăng nhập chưa đạt chuẩn doanh nghiệp.

## 2. Vấn đề, nguyên nhân, mức độ ảnh hưởng, giải pháp

| Vấn đề | Nguyên nhân | Mức độ | Giải pháp |
|---|---|---:|---|
| Nhiều trang chưa hoàn chỉnh | Component placeholder, thiếu API | Cao | Hoàn thiện giao diện và API cho Rooms, Bookings, Services, Billing, Reports, Customers, Employees |
| Không đủ phòng để test đặt phòng | SQL seed ít dữ liệu | Cao | Thêm 30 phòng cụ thể theo tầng 1-5 |
| Dashboard thiếu KPI | Chưa có summary API đầy đủ | Trung bình | Bổ sung tổng phòng, phòng trống, đang thuê, bảo trì, khách lưu trú, doanh thu và biểu đồ trạng thái |
| Room Management thiếu tìm kiếm/lọc/phân trang | Render toàn bộ danh sách | Trung bình | Thêm keyword search, status filter, type filter, pagination |
| Thiếu Customer/Employee Management | Chưa có route/controller/DAO | Cao | Thêm CRUD và màn hình quản lý riêng |
| Password lưu plain text | Auth kiểm tra trực tiếp chuỗi password | Cao | Bổ sung hash/verify bằng Node crypto scrypt; tài khoản seed đã chuyển sang hash |
| Thiếu phân quyền API | Chỉ kiểm tra token hoặc public | Cao | Thêm RBAC middleware `allowRoles()` |
| DB config dễ lỗi | `DB_NAME`/`DB_DATABASE` không thống nhất | Cao | Chuẩn hóa config, hỗ trợ cả hai biến để tránh lỗi |
| UX khi lỗi dữ liệu chưa tốt | Thiếu alert/loading/empty state | Trung bình | Bổ sung trạng thái tải, thông báo thành công/lỗi, empty state |
| Server dễ crash khi chưa có DB | Phụ thuộc SQL Server | Cao | Thêm fallback mock data để frontend vẫn chạy demo được |

## 3. Code hoàn chỉnh đã chỉnh

Các nhóm file chính đã chỉnh:

- `client/src/App.jsx`
- `client/src/App.css`
- `client/src/pages/Dashboard/Dashboard.jsx`
- `client/src/pages/Dashboard/Sidebar.jsx`
- `client/src/pages/Rooms/RoomList.jsx`
- `client/src/pages/Customers/CustomerList.jsx`
- `client/src/pages/Employees/EmployeeList.jsx`
- `client/src/api/customerApi.js`
- `client/src/api/employeeApi.js`
- `server/index.js`
- `server/config/db.js`
- `server/controllers/*`
- `server/dao/*`
- `server/routes/*`
- `server/middlewares/roleMiddleware.js`
- `server/middlewares/securityMiddleware.js`
- `server/utils/passwordUtils.js`
- `server/database/hotel_management_setup.sql`

## 4. Best practices đã áp dụng

- Tách layer backend theo route/controller/DAO.
- Sử dụng parameterized query với `mssql` template literal để giảm nguy cơ SQL Injection.
- JWT authentication cho API private.
- Role-based authorization cho các chức năng nhạy cảm.
- Password hashing bằng `crypto.scrypt`.
- UI responsive, reusable CSS utility, empty state, loading state.
- Fallback mock data để demo ổn định khi SQL Server chưa chạy.
- Không hard-code API base URL; dùng `VITE_API_BASE_URL` hoặc fallback `localhost:5000/api`.

## 5. Kết quả kiểm thử

Đã kiểm tra:

```bash
npm run build
```

Kết quả: React frontend build thành công.

Đã chạy backend ở mock mode:

```bash
USE_MOCK_DB=true PORT=5099 npm start
GET /api/health
POST /api/auth/login
GET /api/customers
```

Kết quả: backend chạy, login bằng tài khoản seed thành công, API protected hoạt động khi có JWT.

Lưu ý: môi trường xử lý không có SQL Server thật, nên phần kết nối SQL Server cần chạy lại trên máy Windows/SSMS của bạn bằng file SQL đi kèm.

## 6. Đề xuất nâng cấp tiếp theo

- AI OCR Check-in: tự động đọc CCCD/Hộ chiếu.
- QR Code Check-in: khách quét mã khi đến khách sạn.
- Real-time Notification bằng Socket.io cho bếp, giặt là, lễ tân.
- Email/SMS Notification cho đặt phòng và thanh toán.
- Quản lý khuyến mãi, thuế, voucher.
- Lịch dọn phòng, bảo trì, phân ca nhân viên.
- Audit log chi tiết cho check-in/out, sửa giá, hủy dịch vụ.
- Docker Compose để chạy frontend/backend/database đồng bộ.
