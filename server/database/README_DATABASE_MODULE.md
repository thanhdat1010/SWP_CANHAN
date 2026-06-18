# HSRM Module 1 - Database

Module này hoàn thiện phần nền tảng database cho hệ thống HSRM - Hotel Operation and Service Management System.

## File chính

```text
server/database/hsrm_full_database_module.sql
```

## Cách chạy

1. Mở SQL Server Management Studio.
2. Mở file `hsrm_full_database_module.sql`.
3. Bấm `Ctrl + A` để chọn toàn bộ.
4. Bấm `Execute`.

Database được tạo:

```text
hotel_management
```

## Nội dung đã có

### Tables

- Roles
- Permissions
- RolePermissions
- Users
- RefreshTokens
- Customers
- Employees
- RoomTypes
- Rooms
- RoomImages
- Bookings
- Stays
- ServiceCategories
- Services
- ServiceOrders
- ServiceOrderItems
- Invoices
- InvoiceDetails
- Payments
- Housekeeping
- AuditLogs
- Notifications
- Reviews
- Promotions

### Constraints

- Primary Keys
- Foreign Keys
- Unique constraints
- Filtered unique indexes for nullable user link
- Check constraints for status, money, date, quantity

### Indexes

- Users role/status
- Customers search
- Employees search
- Rooms status/type
- Bookings room/date/status
- Stays status/room
- Service orders status/date
- Invoices status/date
- Audit entity/date
- Notifications user/read/date

### Views

- v_DashboardSummary
- v_RoomStatusSummary
- v_CurrentGuests
- v_MonthlyRevenue
- v_ServiceRevenue

### Stored Procedures

- sp_WriteAuditLog
- sp_SearchAvailableRooms
- sp_CreateBooking
- sp_CheckInBooking
- sp_CreateServiceOrder
- sp_CheckOutStay

## Seed Accounts

| Role | Username | Password |
|---|---|---|
| Admin | admin1 | admin123 |
| Manager | manager1 | manager123 |
| Receptionist | reception1 | staff123 |
| Customer | customer1 | customer123 |
| Kitchen | kitchen1 | staff123 |
| Housekeeping | housekeeping1 | staff123 |

Password trong database đã lưu dạng hash `scrypt`.

## Lưu ý

Module này chỉ hoàn thiện Database. Module tiếp theo mới chỉnh Backend API để dùng schema mới này.
