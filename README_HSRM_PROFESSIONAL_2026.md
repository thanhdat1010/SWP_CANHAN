# HSRM Hotel Management Website - Professional 2026

## 1. Tổng quan

HSRM là hệ thống quản lý khách sạn gồm frontend React/Vite, backend Node.js/Express và SQL Server. Bản này đã được rà soát, sửa lỗi và nâng cấp theo hướng website đặt phòng khách sạn chuyên nghiệp: giao diện hiện đại, có phân quyền, có dữ liệu 30 phòng cụ thể, API kết nối database và chế độ mock data để không bị trắng màn hình khi chưa bật SQL Server.

## 2. Các lỗi đã phát hiện và đã xử lý

| Nhóm lỗi | Nguyên nhân | Ảnh hưởng | Giải pháp đã áp dụng |
|---|---|---|---|
| Giao diện nhiều màn hình còn placeholder | Trang chỉ hiển thị nội dung tạm | Website chưa giống sản phẩm thật | Hoàn thiện Dashboard, Room, Booking, Service, Billing, Report, Customer, Employee |
| API chưa đủ module nghiệp vụ | Backend mới có auth/room/profile | Frontend không có dữ liệu thật | Bổ sung controller/route/DAO cho reservation, service, invoice, report, customer, employee |
| Cấu hình DB không thống nhất | `.env` và code dùng tên biến khác nhau | Không kết nối được SQL Server | Chuẩn hóa `DB_DATABASE`, vẫn hỗ trợ `DB_NAME` |
| Dữ liệu phòng quá ít | SQL seed ban đầu ít phòng | Khó test đặt phòng | Thêm 30 phòng: 101-106, 201-206, 301-306, 401-406, 501-506 |
| Bảo mật đăng nhập yếu | Password lưu plain text | Rủi ro lộ mật khẩu | Bổ sung hash bằng `crypto.scrypt`, JWT, middleware phân quyền role |
| Thiếu phân quyền API | Route chỉ cần token hoặc public quá nhiều | Người dùng có thể gọi nhầm API không đúng quyền | Thêm `allowRoles()` cho Admin/Manager/Employee/Customer |
| UX chưa đầy đủ | Thiếu loading, filter, empty state | Khó sử dụng khi nhiều dữ liệu | Thêm search, filter, pagination, message, empty state |
| Dashboard thiếu chỉ số vận hành | Chưa hiển thị đủ KPI | Quản lý khó theo dõi | Thêm tổng phòng, phòng trống, đang thuê, bảo trì, khách lưu trú, doanh thu, biểu đồ trạng thái |

## 3. Chức năng đã hoàn thiện

- Đăng nhập / đăng ký bằng JWT.
- Password hash bằng `scrypt` cho tài khoản mới và tài khoản seed.
- Role-based sidebar và API authorization.
- Dashboard tổng quan có KPI và thống kê trạng thái phòng.
- Tìm phòng trống theo ngày nhận/trả và loại phòng.
- Đặt phòng trực tuyến.
- Quản lý 30 phòng cụ thể.
- Quản lý trạng thái phòng: `Available`, `Booked`, `Occupied`, `Dirty`, `Maintenance`.
- Quản lý khách hàng: thêm, sửa, xóa, tìm kiếm, xem lịch sử đặt phòng.
- Quản lý nhân viên: thêm, sửa, xóa, tìm kiếm, phân quyền theo Admin/Manager.
- Quản lý đặt phòng: check-in, check-out, hủy đặt phòng.
- Quản lý dịch vụ khách sạn.
- Hóa đơn khi check-out.
- Báo cáo doanh thu và công suất phòng.
- API fallback mock data khi SQL Server chưa sẵn sàng.

## 4. Cấu trúc thư mục chính

```text
Duan/
├── client/                 # React + Vite
│   ├── src/api/             # Axios API services
│   ├── src/pages/           # Auth, Dashboard, Rooms, Customers, Employees...
│   ├── src/components/      # Component dùng lại
│   └── src/App.css          # UI system chuyên nghiệp
├── server/                 # Express API
│   ├── config/              # SQL Server connection
│   ├── controllers/         # Request handlers
│   ├── dao/                 # Database access layer
│   ├── middleware/          # JWT auth
│   ├── middlewares/         # RBAC + security middleware
│   ├── routes/              # API routes
│   ├── utils/               # Password hashing
│   └── database/            # SQL Server setup script
└── package.json             # Chạy fullstack
```

## 5. Cách chạy database

1. Mở SQL Server Management Studio.
2. Mở file:

```text
server/database/hotel_management_setup.sql
```

3. Bấm `Execute` để tạo database `hotel_management`, bảng và dữ liệu mẫu.

## 6. Cấu hình backend

Mở file `server/.env` và sửa đúng máy bạn:

```env
PORT=5000
DB_USER=sa
DB_PASSWORD=YourStrongPasswordHere
DB_SERVER=localhost
DB_DATABASE=hotel_management
DB_PORT=1433
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
JWT_SECRET=hotel_management_secret
USE_MOCK_DB=false
```

Nếu SQL Server chưa kết nối được, dùng tạm:

```env
USE_MOCK_DB=true
```

## 7. Cách chạy project

Tại thư mục `Duan`:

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

```bash
cd client
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`

## 8. Tài khoản test

| Vai trò | Username | Password |
|---|---|---|
| Admin | admin1 | admin123 |
| Manager | manager1 | manager123 |
| Lễ tân | reception1 | staff123 |
| Khách hàng | customer1 | customer123 |

## 9. Kiểm thử đã chạy

```bash
npm run build
```

Kết quả: frontend build thành công.

```bash
USE_MOCK_DB=true PORT=5099 npm start
GET /api/health
POST /api/auth/login
GET /api/customers
```

Kết quả: backend chạy được bằng mock data, login thành công, API protected đọc được khi có JWT.

## 10. Đề xuất nâng cấp tiếp theo

- AI OCR Check-in để quét CCCD/Hộ chiếu.
- QR Code Check-in cho khách đặt phòng online.
- Socket.io real-time notification cho bếp, giặt là, lễ tân.
- Email/SMS notification khi đặt phòng, hủy phòng, thanh toán.
- Quản lý khuyến mãi, thuế, voucher.
- Lịch dọn phòng và bảo trì.
- Audit log chi tiết cho mọi thao tác quan trọng.
- Dashboard biểu đồ nâng cao bằng chart library.
- Docker Compose cho frontend, backend và SQL Server.

---

## 11. Bản nâng cấp giao diện Luxury UI 2026

Bản này tiếp tục nâng cấp giao diện theo phong cách khách sạn 4-5 sao, vẫn giữ nguyên bản chất Hotel Management System và không xóa API/quy trình quản lý hiện có.

### Nội dung nâng cấp UI/UX

- Thêm header/topbar hiện đại: search, notification, avatar, dark mode toggle.
- Thêm footer chuyên nghiệp: thông tin khách sạn, liên hệ, địa chỉ, mạng xã hội, bản quyền.
- Nâng cấp Dashboard với hero luxury, KPI có icon, animation, featured rooms, quick actions và recent activity.
- Nâng cấp Room Management với card phòng có ảnh, trạng thái, tiện nghi, hover 3D, tilt theo chuột, modal chi tiết.
- Nâng cấp Booking/Search Rooms với ảnh phòng, nút Xem chi tiết, nút Đặt phòng, toast notification và modal đẹp.
- Thêm skeleton loading, empty state, toast success/error, animation fade-in/slide-in.
- Bổ sung 7 loại phòng chuẩn khách sạn cao cấp: Standard Room, Deluxe Room, Premium Room, Executive Room, Family Room, Suite Room, Presidential Suite.
- Tự tạo ảnh minh họa SVG đồng bộ phong cách cho từng loại phòng, không cần tải ảnh ngoài.
- Cập nhật SEO meta trong `client/index.html`.
- Giữ nguyên backend, API và các chức năng quản lý khách sạn hiện có.
