# HSRM Full Workflow Test Cases

| ID | Module | Test Scenario | Test Data | Expected Result |
|---|---|---|---|---|
| TC_AUTH_01 | Auth | Login admin thành công | admin1/admin123 | Vào dashboard, thấy menu Admin |
| TC_AUTH_02 | Auth | Login sai mật khẩu | admin1/123456 | Hiển thị lỗi tài khoản hoặc mật khẩu không chính xác |
| TC_RBAC_01 | RBAC | Customer không thấy Nhân viên | customer1/customer123 | Sidebar không có menu Nhân viên |
| TC_ROOM_01 | Room | Xem danh sách phòng | Admin login | Hiển thị 30 phòng |
| TC_ROOM_02 | Room | Lọc phòng Available | status=Available | Chỉ hiển thị phòng trống |
| TC_ROOM_03 | Room | Đổi trạng thái phòng | Room 101 Available → Maintenance | Cập nhật thành công |
| TC_BOOK_01 | Booking | Tìm phòng trống | ngày mai → ngày mốt | Hiển thị phòng trống hợp lệ |
| TC_BOOK_02 | Booking | Đặt phòng thành công | khách Test, phòng Available | Tạo booking Pending, phòng chuyển Booked |
| TC_BOOK_03 | Booking | Ngày trả nhỏ hơn ngày nhận | check-out < check-in | Hiển thị lỗi validation |
| TC_CHECKIN_01 | Check-in | Check-in booking Pending | booking_id hợp lệ | Booking Checked_in, Stay Active, Room Occupied |
| TC_SERVICE_01 | Service | Thêm dịch vụ mới | Spa 300000 | Dịch vụ xuất hiện trong danh sách |
| TC_SERVICE_02 | Service Order | Cập nhật đơn dịch vụ | Ordered → Accepted → Completed | Trạng thái đơn thay đổi đúng |
| TC_CHECKOUT_01 | Check-out | Check-out booking Checked_in | paymentMethod=Cash | Tạo invoice, booking Checked_out, room Dirty |
| TC_HK_01 | Housekeeping | Dọn phòng sau check-out | Dirty → Cleaning → Available | Phòng có thể bán lại |
| TC_REPORT_01 | Report | Xem báo cáo | Admin/Manager | Hiển thị doanh thu, occupancy, room status |
| TC_AUDIT_01 | Audit | Xem audit log | Admin/Manager | Hiển thị lịch sử thao tác hệ thống |
