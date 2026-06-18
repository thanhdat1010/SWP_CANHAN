-- ============================================================
-- HSRM Hotel Management Database - SQL Server
-- Chạy toàn bộ file này trong SSMS trước khi chạy backend.
-- ============================================================
IF DB_ID('hotel_management') IS NULL
BEGIN
    CREATE DATABASE hotel_management;
END
GO

USE hotel_management;
GO

-- Xóa bảng cũ để có thể chạy lại nhiều lần
IF OBJECT_ID('AuditLog', 'U') IS NOT NULL DROP TABLE AuditLog;
IF OBJECT_ID('Invoice', 'U') IS NOT NULL DROP TABLE Invoice;
IF OBJECT_ID('ServiceUsage', 'U') IS NOT NULL DROP TABLE ServiceUsage;
IF OBJECT_ID('Service', 'U') IS NOT NULL DROP TABLE Service;
IF OBJECT_ID('Stay', 'U') IS NOT NULL DROP TABLE Stay;
IF OBJECT_ID('Booking', 'U') IS NOT NULL DROP TABLE Booking;
IF OBJECT_ID('Room', 'U') IS NOT NULL DROP TABLE Room;
IF OBJECT_ID('RoomType', 'U') IS NOT NULL DROP TABLE RoomType;
IF OBJECT_ID('Customer', 'U') IS NOT NULL DROP TABLE Customer;
IF OBJECT_ID('Employee', 'U') IS NOT NULL DROP TABLE Employee;
IF OBJECT_ID('Account', 'U') IS NOT NULL DROP TABLE Account;
GO

CREATE TABLE Account (
    account_id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'Customer', -- Admin, Manager, Employee, Customer
    email VARCHAR(100) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);

CREATE TABLE Employee (
    employee_id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(100) NOT NULL,
    gender NVARCHAR(10),
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(100),
    position NVARCHAR(50),
    dob DATE NULL,
    address NVARCHAR(255) NULL,
    avatar NVARCHAR(255) NULL,
    account_id INT UNIQUE NULL,
    CONSTRAINT fk_employee_account FOREIGN KEY (account_id) REFERENCES Account(account_id) ON DELETE SET NULL
);

CREATE TABLE Customer (
    customer_id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(100) NOT NULL,
    identity_card VARCHAR(20) NULL UNIQUE,
    phone VARCHAR(15) NULL,
    email VARCHAR(100),
    gender NVARCHAR(10),
    dob DATE NULL,
    address NVARCHAR(255) NULL,
    avatar NVARCHAR(255) NULL,
    account_id INT UNIQUE NULL,
    CONSTRAINT fk_customer_account FOREIGN KEY (account_id) REFERENCES Account(account_id) ON DELETE SET NULL
);

CREATE TABLE RoomType (
    room_type_id INT IDENTITY(1,1) PRIMARY KEY,
    type_name NVARCHAR(50) NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL,
    capacity INT NOT NULL,
    description NVARCHAR(255) NULL
);

CREATE TABLE Room (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL UNIQUE,
    status NVARCHAR(20) NOT NULL DEFAULT 'Available', -- Available, Booked, Occupied, Dirty, Maintenance
    room_type_id INT NULL,
    floor INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_room_room_type FOREIGN KEY (room_type_id) REFERENCES RoomType(room_type_id) ON DELETE SET NULL
);

CREATE TABLE Booking (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    booking_date DATETIME NOT NULL DEFAULT GETDATE(),
    expected_check_in DATETIME NOT NULL,
    expected_check_out DATETIME NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending, Confirmed, Cancelled, Checked_in, Checked_out
    CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id) REFERENCES Customer(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_room FOREIGN KEY (room_id) REFERENCES Room(room_id) ON DELETE CASCADE
);

CREATE TABLE Stay (
    stay_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NULL,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    actual_check_in DATETIME NOT NULL,
    actual_check_out DATETIME NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'Active', -- Active, Completed
    CONSTRAINT fk_stay_booking FOREIGN KEY (booking_id) REFERENCES Booking(booking_id) ON DELETE SET NULL,
    CONSTRAINT fk_stay_customer FOREIGN KEY (customer_id) REFERENCES Customer(customer_id),
    CONSTRAINT fk_stay_room FOREIGN KEY (room_id) REFERENCES Room(room_id)
);

CREATE TABLE Service (
    service_id INT IDENTITY(1,1) PRIMARY KEY,
    service_name NVARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description NVARCHAR(255) NULL
);

CREATE TABLE ServiceUsage (
    usage_id INT IDENTITY(1,1) PRIMARY KEY,
    stay_id INT NOT NULL,
    service_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    order_time DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT fk_usage_stay FOREIGN KEY (stay_id) REFERENCES Stay(stay_id) ON DELETE CASCADE,
    CONSTRAINT fk_usage_service FOREIGN KEY (service_id) REFERENCES Service(service_id)
);

CREATE TABLE Invoice (
    invoice_id INT IDENTITY(1,1) PRIMARY KEY,
    stay_id INT NOT NULL UNIQUE,
    employee_id INT NULL,
    room_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
    service_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    payment_time DATETIME NOT NULL DEFAULT GETDATE(),
    payment_method NVARCHAR(30) NOT NULL DEFAULT 'Cash',
    payment_status NVARCHAR(20) NOT NULL DEFAULT 'Paid',
    CONSTRAINT fk_invoice_stay FOREIGN KEY (stay_id) REFERENCES Stay(stay_id),
    CONSTRAINT fk_invoice_employee FOREIGN KEY (employee_id) REFERENCES Employee(employee_id) ON DELETE SET NULL
);

CREATE TABLE AuditLog (
    log_id INT IDENTITY(1,1) PRIMARY KEY,
    entity_name VARCHAR(50) NOT NULL,
    reference_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    changed_by INT NULL,
    old_value NVARCHAR(MAX) NULL,
    new_value NVARCHAR(MAX) NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);
GO

INSERT INTO Account (username, password, role, email) VALUES
('admin1', 'scrypt:157b24e234af131276347a5f3e097f45:667df8a76c675d93b602d61af6c3343de7795d5ab687b5b00a5e3d865255e9a3c3eba6c88ec40170668b1d9f5c920eaeccc0333bfda962b0b271471a27700535', 'Admin', 'admin@hotel.com'),
('manager1', 'scrypt:c9d14c50ddff626f0c5d1de3e38b7f2a:988cc7b74968724ae007039cbfdd6efc34bab61d724dfec3df1109e35ed8b7c2283752b60435e09447a9fdb30dbe2004af843103be74322cecfd00669304f69f', 'Manager', 'manager@hotel.com'),
('reception1', 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', 'Employee', 'reception1@hotel.com'),
('customer1', 'scrypt:bc610b79abf8cef2821f795aea1b981c:97bd496e844b263dca6a30d26fe155db07bc287fd90aef34c1ecaeae7e17c298893988a93fcb360c17abf53ff3f873134581a56034d2142fefade1ed5d26cd9b', 'Customer', 'customer1@gmail.com');

INSERT INTO Employee (full_name, gender, phone, email, position, dob, address, account_id) VALUES
(N'Nguyễn Văn Admin', N'Nam', '0900000001', 'admin@hotel.com', N'Quản trị viên', '1995-01-01', N'Hà Nội', 1),
(N'Trần Thị Manager', N'Nữ', '0900000002', 'manager@hotel.com', N'Quản lý khách sạn', '1994-02-02', N'Hà Nội', 2),
(N'Lê Hoàng Reception', N'Nam', '0900000003', 'reception1@hotel.com', N'Lễ tân', '1998-03-03', N'Hà Nội', 3);

INSERT INTO Customer (full_name, identity_card, phone, email, gender, dob, address, account_id) VALUES
(N'Phạm Minh Quân', '012345678901', '0933444555', 'customer1@gmail.com', N'Nam', '2000-06-15', N'Đà Nẵng', 4),
(N'Hoàng Ngọc Anh', '023456789012', '0944555666', 'anhhn@gmail.com', N'Nữ', '1999-04-20', N'Hồ Chí Minh', NULL),
(N'Vũ Đức Đạt', '034567890123', '0955666777', 'datvd@gmail.com', N'Nam', '1998-11-02', N'Huế', NULL);

INSERT INTO RoomType (type_name, price_per_night, capacity, description) VALUES
(N'Standard Room', 900000, 2, N'Phòng tiêu chuẩn sang trọng, phù hợp khách công tác hoặc lưu trú ngắn ngày.'),
(N'Deluxe Room', 1400000, 2, N'Phòng Deluxe hiện đại, view đẹp, đầy đủ tiện nghi 4 sao.'),
(N'Premium Room', 1900000, 2, N'Phòng Premium cao cấp với không gian rộng và nội thất tinh tế.'),
(N'Executive Room', 2600000, 2, N'Phòng Executive dành cho khách doanh nhân, có khu vực làm việc riêng.'),
(N'Family Room', 2800000, 4, N'Phòng gia đình rộng rãi, phù hợp nhóm bạn và gia đình nhỏ.'),
(N'Suite Room', 3800000, 2, N'Suite cao cấp có phòng khách riêng, bồn tắm và dịch vụ ưu tiên.'),
(N'Presidential Suite', 8500000, 2, N'Hạng phòng sang trọng nhất với không gian VIP và dịch vụ đặc quyền.');

INSERT INTO Room (room_number, status, room_type_id, floor) VALUES
('101', N'Available', 1, 1),
('102', N'Available', 1, 1),
('103', N'Available', 1, 1),
('104', N'Available', 1, 1),
('105', N'Available', 1, 1),
('106', N'Available', 1, 1),
('201', N'Booked', 2, 2),
('202', N'Available', 2, 2),
('203', N'Available', 2, 2),
('204', N'Available', 2, 2),
('205', N'Available', 3, 2),
('206', N'Available', 3, 2),
('301', N'Available', 5, 3),
('302', N'Available', 5, 3),
('303', N'Available', 5, 3),
('304', N'Available', 5, 3),
('305', N'Dirty', 5, 3),
('306', N'Available', 5, 3),
('401', N'Available', 4, 4),
('402', N'Available', 4, 4),
('403', N'Available', 4, 4),
('404', N'Available', 6, 4),
('405', N'Available', 6, 4),
('406', N'Maintenance', 7, 4),
('501', N'Available', 1, 5),
('502', N'Available', 2, 5),
('503', N'Occupied', 3, 5),
('504', N'Available', 4, 5),
('505', N'Available', 6, 5),
('506', N'Available', 7, 5);

INSERT INTO Booking (customer_id, room_id, expected_check_in, expected_check_out, status) VALUES
(1, 7, '2026-06-20', '2026-06-22', N'Pending');

INSERT INTO Service (service_name, price, description) VALUES
(N'Nước suối', 15000, N'Nước suối 500ml'),
(N'Giặt là', 30000, N'Giặt là theo bộ'),
(N'Bữa sáng buffet', 120000, N'Buffet sáng tại nhà hàng tầng 2'),
(N'Thuê xe máy', 150000, N'Thuê xe máy theo ngày');
GO
