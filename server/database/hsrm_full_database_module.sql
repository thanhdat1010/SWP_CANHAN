/*
============================================================
HSRM - Hotel Operation and Service Management System
MODULE 1: COMPLETE SQL SERVER DATABASE SCHEMA
Technology: SQL Server
Purpose: Production-ready database foundation for React + Node/Express + SQL Server HSRM
============================================================
*/

IF DB_ID('hotel_management') IS NULL
BEGIN
    CREATE DATABASE hotel_management;
END
GO

USE hotel_management;
GO

/* ============================================================
   0. DROP OLD OBJECTS - SAFE RE-RUN SCRIPT
============================================================ */
IF OBJECT_ID('dbo.sp_CheckOutStay', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CheckOutStay;
IF OBJECT_ID('dbo.sp_CheckInBooking', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CheckInBooking;
IF OBJECT_ID('dbo.sp_CreateServiceOrder', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateServiceOrder;
IF OBJECT_ID('dbo.sp_CreateBooking', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateBooking;
IF OBJECT_ID('dbo.sp_SearchAvailableRooms', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_SearchAvailableRooms;
IF OBJECT_ID('dbo.sp_WriteAuditLog', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_WriteAuditLog;
GO

IF OBJECT_ID('dbo.v_ServiceRevenue', 'V') IS NOT NULL DROP VIEW dbo.v_ServiceRevenue;
IF OBJECT_ID('dbo.v_MonthlyRevenue', 'V') IS NOT NULL DROP VIEW dbo.v_MonthlyRevenue;
IF OBJECT_ID('dbo.v_CurrentGuests', 'V') IS NOT NULL DROP VIEW dbo.v_CurrentGuests;
IF OBJECT_ID('dbo.v_RoomStatusSummary', 'V') IS NOT NULL DROP VIEW dbo.v_RoomStatusSummary;
IF OBJECT_ID('dbo.v_DashboardSummary', 'V') IS NOT NULL DROP VIEW dbo.v_DashboardSummary;
GO

IF OBJECT_ID('dbo.RolePermissions', 'U') IS NOT NULL DROP TABLE dbo.RolePermissions;
IF OBJECT_ID('dbo.RefreshTokens', 'U') IS NOT NULL DROP TABLE dbo.RefreshTokens;
IF OBJECT_ID('dbo.Payments', 'U') IS NOT NULL DROP TABLE dbo.Payments;
IF OBJECT_ID('dbo.InvoiceDetails', 'U') IS NOT NULL DROP TABLE dbo.InvoiceDetails;
IF OBJECT_ID('dbo.Invoices', 'U') IS NOT NULL DROP TABLE dbo.Invoices;
IF OBJECT_ID('dbo.ServiceOrderItems', 'U') IS NOT NULL DROP TABLE dbo.ServiceOrderItems;
IF OBJECT_ID('dbo.ServiceOrders', 'U') IS NOT NULL DROP TABLE dbo.ServiceOrders;
IF OBJECT_ID('dbo.Housekeeping', 'U') IS NOT NULL DROP TABLE dbo.Housekeeping;
IF OBJECT_ID('dbo.Reviews', 'U') IS NOT NULL DROP TABLE dbo.Reviews;
IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.AuditLogs', 'U') IS NOT NULL DROP TABLE dbo.AuditLogs;
IF OBJECT_ID('dbo.Stays', 'U') IS NOT NULL DROP TABLE dbo.Stays;
IF OBJECT_ID('dbo.Bookings', 'U') IS NOT NULL DROP TABLE dbo.Bookings;
IF OBJECT_ID('dbo.RoomImages', 'U') IS NOT NULL DROP TABLE dbo.RoomImages;
IF OBJECT_ID('dbo.Rooms', 'U') IS NOT NULL DROP TABLE dbo.Rooms;
IF OBJECT_ID('dbo.RoomTypes', 'U') IS NOT NULL DROP TABLE dbo.RoomTypes;
IF OBJECT_ID('dbo.Services', 'U') IS NOT NULL DROP TABLE dbo.Services;
IF OBJECT_ID('dbo.ServiceCategories', 'U') IS NOT NULL DROP TABLE dbo.ServiceCategories;
IF OBJECT_ID('dbo.Promotions', 'U') IS NOT NULL DROP TABLE dbo.Promotions;
IF OBJECT_ID('dbo.Customers', 'U') IS NOT NULL DROP TABLE dbo.Customers;
IF OBJECT_ID('dbo.Employees', 'U') IS NOT NULL DROP TABLE dbo.Employees;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Permissions', 'U') IS NOT NULL DROP TABLE dbo.Permissions;
IF OBJECT_ID('dbo.Roles', 'U') IS NOT NULL DROP TABLE dbo.Roles;
GO

/* ============================================================
   1. SECURITY / ACCOUNT MANAGEMENT
============================================================ */
CREATE TABLE dbo.Roles (
    role_id INT IDENTITY(1,1) CONSTRAINT PK_Roles PRIMARY KEY,
    role_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Roles_role_code UNIQUE,
    role_name NVARCHAR(80) NOT NULL,
    description NVARCHAR(255) NULL,
    is_active BIT NOT NULL CONSTRAINT DF_Roles_is_active DEFAULT 1,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Roles_created_at DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.Permissions (
    permission_id INT IDENTITY(1,1) CONSTRAINT PK_Permissions PRIMARY KEY,
    permission_code VARCHAR(80) NOT NULL CONSTRAINT UQ_Permissions_permission_code UNIQUE,
    module_name VARCHAR(50) NOT NULL,
    action_name VARCHAR(50) NOT NULL,
    description NVARCHAR(255) NULL
);

CREATE TABLE dbo.RolePermissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    CONSTRAINT PK_RolePermissions PRIMARY KEY (role_id, permission_id),
    CONSTRAINT FK_RolePermissions_Roles FOREIGN KEY (role_id) REFERENCES dbo.Roles(role_id) ON DELETE CASCADE,
    CONSTRAINT FK_RolePermissions_Permissions FOREIGN KEY (permission_id) REFERENCES dbo.Permissions(permission_id) ON DELETE CASCADE
);

CREATE TABLE dbo.Users (
    user_id INT IDENTITY(1,1) CONSTRAINT PK_Users PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    status VARCHAR(20) NOT NULL CONSTRAINT DF_Users_status DEFAULT 'Active',
    failed_login_count INT NOT NULL CONSTRAINT DF_Users_failed_login_count DEFAULT 0,
    locked_until DATETIME2 NULL,
    last_login_at DATETIME2 NULL,
    password_changed_at DATETIME2 NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Users_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT UQ_Users_username UNIQUE (username),
    CONSTRAINT UQ_Users_email UNIQUE (email),
    CONSTRAINT FK_Users_Roles FOREIGN KEY (role_id) REFERENCES dbo.Roles(role_id),
    CONSTRAINT CK_Users_status CHECK (status IN ('Active','Inactive','Locked','Deleted'))
);

CREATE TABLE dbo.RefreshTokens (
    refresh_token_id BIGINT IDENTITY(1,1) CONSTRAINT PK_RefreshTokens PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME2 NOT NULL,
    revoked_at DATETIME2 NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_RefreshTokens_created_at DEFAULT SYSUTCDATETIME(),
    created_by_ip VARCHAR(45) NULL,
    CONSTRAINT FK_RefreshTokens_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id) ON DELETE CASCADE
);
GO

/* ============================================================
   2. CUSTOMER / EMPLOYEE
============================================================ */
CREATE TABLE dbo.Employees (
    employee_id INT IDENTITY(1,1) CONSTRAINT PK_Employees PRIMARY KEY,
    user_id INT NULL,
    employee_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Employees_employee_code UNIQUE,
    full_name NVARCHAR(120) NOT NULL,
    gender NVARCHAR(10) NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NULL,
    position NVARCHAR(80) NOT NULL,
    department NVARCHAR(80) NULL,
    shift_name NVARCHAR(40) NULL,
    hire_date DATE NULL,
    salary DECIMAL(12,2) NULL,
    dob DATE NULL,
    address NVARCHAR(255) NULL,
    avatar_url NVARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL CONSTRAINT DF_Employees_status DEFAULT 'Active',
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Employees_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT FK_Employees_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id) ON DELETE SET NULL,
    CONSTRAINT CK_Employees_status CHECK (status IN ('Active','Inactive','OnLeave','Deleted'))
);
CREATE UNIQUE INDEX UX_Employees_user_not_null ON dbo.Employees(user_id) WHERE user_id IS NOT NULL;

CREATE TABLE dbo.Customers (
    customer_id INT IDENTITY(1,1) CONSTRAINT PK_Customers PRIMARY KEY,
    user_id INT NULL,
    customer_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Customers_customer_code UNIQUE,
    full_name NVARCHAR(120) NOT NULL,
    identity_card VARCHAR(30) NULL,
    passport_no VARCHAR(30) NULL,
    phone VARCHAR(20) NULL,
    email VARCHAR(120) NULL,
    gender NVARCHAR(10) NULL,
    dob DATE NULL,
    nationality NVARCHAR(80) NULL,
    address NVARCHAR(255) NULL,
    avatar_url NVARCHAR(500) NULL,
    loyalty_level VARCHAR(20) NOT NULL CONSTRAINT DF_Customers_loyalty DEFAULT 'Standard',
    status VARCHAR(20) NOT NULL CONSTRAINT DF_Customers_status DEFAULT 'Active',
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Customers_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT FK_Customers_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id) ON DELETE SET NULL,
    CONSTRAINT CK_Customers_status CHECK (status IN ('Active','Inactive','Deleted')),
    CONSTRAINT CK_Customers_loyalty CHECK (loyalty_level IN ('Standard','Silver','Gold','Platinum','VIP'))
);
CREATE UNIQUE INDEX UX_Customers_user_not_null ON dbo.Customers(user_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX UX_Customers_identity_not_null ON dbo.Customers(identity_card) WHERE identity_card IS NOT NULL;
GO

/* ============================================================
   3. ROOM MANAGEMENT
============================================================ */
CREATE TABLE dbo.RoomTypes (
    room_type_id INT IDENTITY(1,1) CONSTRAINT PK_RoomTypes PRIMARY KEY,
    type_code VARCHAR(30) NOT NULL CONSTRAINT UQ_RoomTypes_type_code UNIQUE,
    type_name NVARCHAR(80) NOT NULL,
    base_price DECIMAL(12,2) NOT NULL,
    capacity INT NOT NULL,
    bed_type NVARCHAR(80) NULL,
    amenities NVARCHAR(MAX) NULL,
    description NVARCHAR(500) NULL,
    thumbnail_url NVARCHAR(500) NULL,
    is_active BIT NOT NULL CONSTRAINT DF_RoomTypes_is_active DEFAULT 1,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_RoomTypes_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_RoomTypes_base_price CHECK (base_price >= 0),
    CONSTRAINT CK_RoomTypes_capacity CHECK (capacity > 0)
);

CREATE TABLE dbo.Rooms (
    room_id INT IDENTITY(1,1) CONSTRAINT PK_Rooms PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL CONSTRAINT UQ_Rooms_room_number UNIQUE,
    room_type_id INT NOT NULL,
    floor_no INT NOT NULL,
    current_price DECIMAL(12,2) NULL,
    status VARCHAR(20) NOT NULL CONSTRAINT DF_Rooms_status DEFAULT 'Available',
    description NVARCHAR(500) NULL,
    main_image_url NVARCHAR(500) NULL,
    is_active BIT NOT NULL CONSTRAINT DF_Rooms_is_active DEFAULT 1,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Rooms_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT FK_Rooms_RoomTypes FOREIGN KEY (room_type_id) REFERENCES dbo.RoomTypes(room_type_id),
    CONSTRAINT CK_Rooms_status CHECK (status IN ('Available','Booked','Occupied','Dirty','Cleaning','Maintenance','OutOfService')),
    CONSTRAINT CK_Rooms_floor CHECK (floor_no > 0),
    CONSTRAINT CK_Rooms_current_price CHECK (current_price IS NULL OR current_price >= 0)
);

CREATE TABLE dbo.RoomImages (
    room_image_id INT IDENTITY(1,1) CONSTRAINT PK_RoomImages PRIMARY KEY,
    room_id INT NOT NULL,
    image_url NVARCHAR(500) NOT NULL,
    alt_text NVARCHAR(255) NULL,
    display_order INT NOT NULL CONSTRAINT DF_RoomImages_order DEFAULT 1,
    is_primary BIT NOT NULL CONSTRAINT DF_RoomImages_primary DEFAULT 0,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_RoomImages_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_RoomImages_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id) ON DELETE CASCADE
);
GO

/* ============================================================
   4. PROMOTION / BOOKING / STAY
============================================================ */
CREATE TABLE dbo.Promotions (
    promotion_id INT IDENTITY(1,1) CONSTRAINT PK_Promotions PRIMARY KEY,
    promotion_code VARCHAR(40) NOT NULL CONSTRAINT UQ_Promotions_code UNIQUE,
    promotion_name NVARCHAR(120) NOT NULL,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(12,2) NOT NULL,
    start_date DATETIME2 NOT NULL,
    end_date DATETIME2 NOT NULL,
    usage_limit INT NULL,
    used_count INT NOT NULL CONSTRAINT DF_Promotions_used_count DEFAULT 0,
    status VARCHAR(20) NOT NULL CONSTRAINT DF_Promotions_status DEFAULT 'Active',
    CONSTRAINT CK_Promotions_discount_type CHECK (discount_type IN ('Percent','Fixed')),
    CONSTRAINT CK_Promotions_discount_value CHECK (discount_value >= 0),
    CONSTRAINT CK_Promotions_status CHECK (status IN ('Active','Inactive','Expired')),
    CONSTRAINT CK_Promotions_date CHECK (end_date > start_date)
);

CREATE TABLE dbo.Bookings (
    booking_id INT IDENTITY(1,1) CONSTRAINT PK_Bookings PRIMARY KEY,
    booking_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Bookings_booking_code UNIQUE,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    promotion_id INT NULL,
    booked_by_user_id INT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    adult_count INT NOT NULL CONSTRAINT DF_Bookings_adult_count DEFAULT 1,
    child_count INT NOT NULL CONSTRAINT DF_Bookings_child_count DEFAULT 0,
    booking_status VARCHAR(20) NOT NULL CONSTRAINT DF_Bookings_status DEFAULT 'Pending',
    room_price DECIMAL(12,2) NOT NULL,
    estimated_total DECIMAL(12,2) NOT NULL,
    note NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Bookings_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    cancelled_at DATETIME2 NULL,
    cancel_reason NVARCHAR(255) NULL,
    CONSTRAINT FK_Bookings_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id),
    CONSTRAINT FK_Bookings_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id),
    CONSTRAINT FK_Bookings_Promotions FOREIGN KEY (promotion_id) REFERENCES dbo.Promotions(promotion_id),
    CONSTRAINT FK_Bookings_Users FOREIGN KEY (booked_by_user_id) REFERENCES dbo.Users(user_id),
    CONSTRAINT CK_Bookings_dates CHECK (check_out_date > check_in_date),
    CONSTRAINT CK_Bookings_status CHECK (booking_status IN ('Pending','Confirmed','Checked-in','Checked-out','Cancelled','NoShow')),
    CONSTRAINT CK_Bookings_people CHECK (adult_count > 0 AND child_count >= 0),
    CONSTRAINT CK_Bookings_money CHECK (room_price >= 0 AND estimated_total >= 0)
);

CREATE TABLE dbo.Stays (
    stay_id INT IDENTITY(1,1) CONSTRAINT PK_Stays PRIMARY KEY,
    stay_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Stays_stay_code UNIQUE,
    booking_id INT NOT NULL,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    checked_in_by INT NULL,
    checked_out_by INT NULL,
    actual_check_in DATETIME2 NOT NULL CONSTRAINT DF_Stays_checkin DEFAULT SYSUTCDATETIME(),
    actual_check_out DATETIME2 NULL,
    stay_status VARCHAR(20) NOT NULL CONSTRAINT DF_Stays_status DEFAULT 'Active',
    registration_note NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Stays_created_at DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 NULL,
    CONSTRAINT FK_Stays_Bookings FOREIGN KEY (booking_id) REFERENCES dbo.Bookings(booking_id),
    CONSTRAINT FK_Stays_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id),
    CONSTRAINT FK_Stays_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id),
    CONSTRAINT FK_Stays_CheckinUser FOREIGN KEY (checked_in_by) REFERENCES dbo.Users(user_id),
    CONSTRAINT FK_Stays_CheckoutUser FOREIGN KEY (checked_out_by) REFERENCES dbo.Users(user_id),
    CONSTRAINT CK_Stays_status CHECK (stay_status IN ('Active','Completed','Cancelled'))
);
GO

/* ============================================================
   5. SERVICE MANAGEMENT
============================================================ */
CREATE TABLE dbo.ServiceCategories (
    service_category_id INT IDENTITY(1,1) CONSTRAINT PK_ServiceCategories PRIMARY KEY,
    category_code VARCHAR(30) NOT NULL CONSTRAINT UQ_ServiceCategories_code UNIQUE,
    category_name NVARCHAR(80) NOT NULL,
    description NVARCHAR(255) NULL,
    is_active BIT NOT NULL CONSTRAINT DF_ServiceCategories_is_active DEFAULT 1
);

CREATE TABLE dbo.Services (
    service_id INT IDENTITY(1,1) CONSTRAINT PK_Services PRIMARY KEY,
    service_category_id INT NOT NULL,
    service_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Services_code UNIQUE,
    service_name NVARCHAR(120) NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    unit_name NVARCHAR(30) NOT NULL CONSTRAINT DF_Services_unit DEFAULT N'Lần',
    image_url NVARCHAR(500) NULL,
    description NVARCHAR(500) NULL,
    is_active BIT NOT NULL CONSTRAINT DF_Services_is_active DEFAULT 1,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Services_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Services_ServiceCategories FOREIGN KEY (service_category_id) REFERENCES dbo.ServiceCategories(service_category_id),
    CONSTRAINT CK_Services_price CHECK (price >= 0)
);

CREATE TABLE dbo.ServiceOrders (
    service_order_id INT IDENTITY(1,1) CONSTRAINT PK_ServiceOrders PRIMARY KEY,
    order_code VARCHAR(30) NOT NULL CONSTRAINT UQ_ServiceOrders_order_code UNIQUE,
    stay_id INT NOT NULL,
    customer_id INT NOT NULL,
    room_id INT NOT NULL,
    requested_by_user_id INT NULL,
    assigned_to_employee_id INT NULL,
    order_status VARCHAR(20) NOT NULL CONSTRAINT DF_ServiceOrders_status DEFAULT 'Ordered',
    order_note NVARCHAR(500) NULL,
    total_amount DECIMAL(12,2) NOT NULL CONSTRAINT DF_ServiceOrders_total DEFAULT 0,
    ordered_at DATETIME2 NOT NULL CONSTRAINT DF_ServiceOrders_ordered_at DEFAULT SYSUTCDATETIME(),
    accepted_at DATETIME2 NULL,
    completed_at DATETIME2 NULL,
    cancelled_at DATETIME2 NULL,
    CONSTRAINT FK_ServiceOrders_Stays FOREIGN KEY (stay_id) REFERENCES dbo.Stays(stay_id),
    CONSTRAINT FK_ServiceOrders_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id),
    CONSTRAINT FK_ServiceOrders_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id),
    CONSTRAINT FK_ServiceOrders_Users FOREIGN KEY (requested_by_user_id) REFERENCES dbo.Users(user_id),
    CONSTRAINT FK_ServiceOrders_Employees FOREIGN KEY (assigned_to_employee_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_ServiceOrders_status CHECK (order_status IN ('Ordered','Accepted','Preparing','Processing','Completed','Cancelled')),
    CONSTRAINT CK_ServiceOrders_total CHECK (total_amount >= 0)
);

CREATE TABLE dbo.ServiceOrderItems (
    service_order_item_id INT IDENTITY(1,1) CONSTRAINT PK_ServiceOrderItems PRIMARY KEY,
    service_order_id INT NOT NULL,
    service_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    line_total AS (CONVERT(DECIMAL(12,2), quantity * unit_price)) PERSISTED,
    note NVARCHAR(255) NULL,
    CONSTRAINT FK_ServiceOrderItems_ServiceOrders FOREIGN KEY (service_order_id) REFERENCES dbo.ServiceOrders(service_order_id) ON DELETE CASCADE,
    CONSTRAINT FK_ServiceOrderItems_Services FOREIGN KEY (service_id) REFERENCES dbo.Services(service_id),
    CONSTRAINT CK_ServiceOrderItems_quantity CHECK (quantity > 0),
    CONSTRAINT CK_ServiceOrderItems_unit_price CHECK (unit_price >= 0)
);
GO

/* ============================================================
   6. BILLING / PAYMENT
============================================================ */
CREATE TABLE dbo.Invoices (
    invoice_id INT IDENTITY(1,1) CONSTRAINT PK_Invoices PRIMARY KEY,
    invoice_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Invoices_invoice_code UNIQUE,
    stay_id INT NOT NULL,
    booking_id INT NOT NULL,
    customer_id INT NOT NULL,
    generated_by_user_id INT NULL,
    room_charge DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_room_charge DEFAULT 0,
    service_charge DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_service_charge DEFAULT 0,
    discount_amount DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_discount DEFAULT 0,
    vat_rate DECIMAL(5,2) NOT NULL CONSTRAINT DF_Invoices_vat_rate DEFAULT 8,
    vat_amount DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_vat_amount DEFAULT 0,
    tax_amount DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_tax_amount DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL CONSTRAINT DF_Invoices_total DEFAULT 0,
    invoice_status VARCHAR(20) NOT NULL CONSTRAINT DF_Invoices_status DEFAULT 'Draft',
    issued_at DATETIME2 NOT NULL CONSTRAINT DF_Invoices_issued_at DEFAULT SYSUTCDATETIME(),
    paid_at DATETIME2 NULL,
    note NVARCHAR(500) NULL,
    CONSTRAINT FK_Invoices_Stays FOREIGN KEY (stay_id) REFERENCES dbo.Stays(stay_id),
    CONSTRAINT FK_Invoices_Bookings FOREIGN KEY (booking_id) REFERENCES dbo.Bookings(booking_id),
    CONSTRAINT FK_Invoices_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id),
    CONSTRAINT FK_Invoices_Users FOREIGN KEY (generated_by_user_id) REFERENCES dbo.Users(user_id),
    CONSTRAINT CK_Invoices_status CHECK (invoice_status IN ('Draft','Issued','Paid','Cancelled','Refunded')),
    CONSTRAINT CK_Invoices_money CHECK (room_charge >= 0 AND service_charge >= 0 AND discount_amount >= 0 AND vat_amount >= 0 AND tax_amount >= 0 AND total_amount >= 0)
);
CREATE UNIQUE INDEX UX_Invoices_stay_active ON dbo.Invoices(stay_id) WHERE invoice_status <> 'Cancelled';

CREATE TABLE dbo.InvoiceDetails (
    invoice_detail_id INT IDENTITY(1,1) CONSTRAINT PK_InvoiceDetails PRIMARY KEY,
    invoice_id INT NOT NULL,
    detail_type VARCHAR(20) NOT NULL,
    reference_id INT NULL,
    description NVARCHAR(255) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    line_total AS (CONVERT(DECIMAL(12,2), quantity * unit_price)) PERSISTED,
    CONSTRAINT FK_InvoiceDetails_Invoices FOREIGN KEY (invoice_id) REFERENCES dbo.Invoices(invoice_id) ON DELETE CASCADE,
    CONSTRAINT CK_InvoiceDetails_type CHECK (detail_type IN ('Room','Service','Discount','VAT','Tax','Other')),
    CONSTRAINT CK_InvoiceDetails_money CHECK (quantity >= 0 AND unit_price >= 0)
);

CREATE TABLE dbo.Payments (
    payment_id INT IDENTITY(1,1) CONSTRAINT PK_Payments PRIMARY KEY,
    payment_code VARCHAR(30) NOT NULL CONSTRAINT UQ_Payments_payment_code UNIQUE,
    invoice_id INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    payment_status VARCHAR(20) NOT NULL CONSTRAINT DF_Payments_status DEFAULT 'Pending',
    transaction_ref VARCHAR(100) NULL,
    paid_by_user_id INT NULL,
    paid_at DATETIME2 NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Payments_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Payments_Invoices FOREIGN KEY (invoice_id) REFERENCES dbo.Invoices(invoice_id),
    CONSTRAINT FK_Payments_Users FOREIGN KEY (paid_by_user_id) REFERENCES dbo.Users(user_id),
    CONSTRAINT CK_Payments_method CHECK (payment_method IN ('Cash','Card','BankTransfer','QRCode','EWallet')),
    CONSTRAINT CK_Payments_status CHECK (payment_status IN ('Pending','Paid','Failed','Refunded','Cancelled')),
    CONSTRAINT CK_Payments_amount CHECK (amount >= 0)
);
GO

/* ============================================================
   7. HOUSEKEEPING / REVIEWS / NOTIFICATIONS / AUDIT
============================================================ */
CREATE TABLE dbo.Housekeeping (
    housekeeping_id INT IDENTITY(1,1) CONSTRAINT PK_Housekeeping PRIMARY KEY,
    room_id INT NOT NULL,
    assigned_to_employee_id INT NULL,
    task_type VARCHAR(30) NOT NULL,
    task_status VARCHAR(20) NOT NULL CONSTRAINT DF_Housekeeping_status DEFAULT 'Dirty',
    priority VARCHAR(20) NOT NULL CONSTRAINT DF_Housekeeping_priority DEFAULT 'Normal',
    scheduled_at DATETIME2 NULL,
    started_at DATETIME2 NULL,
    completed_at DATETIME2 NULL,
    maintenance_note NVARCHAR(500) NULL,
    created_by_user_id INT NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Housekeeping_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Housekeeping_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id),
    CONSTRAINT FK_Housekeeping_Employees FOREIGN KEY (assigned_to_employee_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT FK_Housekeeping_Users FOREIGN KEY (created_by_user_id) REFERENCES dbo.Users(user_id),
    CONSTRAINT CK_Housekeeping_task_type CHECK (task_type IN ('Cleaning','Maintenance','Inspection')),
    CONSTRAINT CK_Housekeeping_status CHECK (task_status IN ('Dirty','Cleaning','Available','Maintenance','Completed','Cancelled')),
    CONSTRAINT CK_Housekeeping_priority CHECK (priority IN ('Low','Normal','High','Urgent'))
);

CREATE TABLE dbo.AuditLogs (
    audit_log_id BIGINT IDENTITY(1,1) CONSTRAINT PK_AuditLogs PRIMARY KEY,
    user_id INT NULL,
    action_type VARCHAR(60) NOT NULL,
    entity_name VARCHAR(80) NOT NULL,
    entity_id INT NULL,
    old_value NVARCHAR(MAX) NULL,
    new_value NVARCHAR(MAX) NULL,
    ip_address VARCHAR(45) NULL,
    user_agent NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_AuditLogs_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_AuditLogs_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id)
);

CREATE TABLE dbo.Notifications (
    notification_id BIGINT IDENTITY(1,1) CONSTRAINT PK_Notifications PRIMARY KEY,
    user_id INT NULL,
    role_id INT NULL,
    title NVARCHAR(120) NOT NULL,
    message NVARCHAR(500) NOT NULL,
    notification_type VARCHAR(40) NOT NULL,
    reference_type VARCHAR(60) NULL,
    reference_id INT NULL,
    is_read BIT NOT NULL CONSTRAINT DF_Notifications_is_read DEFAULT 0,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Notifications_created_at DEFAULT SYSUTCDATETIME(),
    read_at DATETIME2 NULL,
    CONSTRAINT FK_Notifications_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id) ON DELETE CASCADE,
    CONSTRAINT FK_Notifications_Roles FOREIGN KEY (role_id) REFERENCES dbo.Roles(role_id) ON DELETE CASCADE
);

CREATE TABLE dbo.Reviews (
    review_id INT IDENTITY(1,1) CONSTRAINT PK_Reviews PRIMARY KEY,
    customer_id INT NOT NULL,
    booking_id INT NULL,
    room_id INT NULL,
    rating INT NOT NULL,
    comment NVARCHAR(1000) NULL,
    review_status VARCHAR(20) NOT NULL CONSTRAINT DF_Reviews_status DEFAULT 'Published',
    created_at DATETIME2 NOT NULL CONSTRAINT DF_Reviews_created_at DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Reviews_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(customer_id),
    CONSTRAINT FK_Reviews_Bookings FOREIGN KEY (booking_id) REFERENCES dbo.Bookings(booking_id),
    CONSTRAINT FK_Reviews_Rooms FOREIGN KEY (room_id) REFERENCES dbo.Rooms(room_id),
    CONSTRAINT CK_Reviews_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT CK_Reviews_status CHECK (review_status IN ('Published','Hidden','Deleted'))
);
GO

/* ============================================================
   8. INDEXES
============================================================ */
CREATE INDEX IX_Users_role_status ON dbo.Users(role_id, status);
CREATE INDEX IX_Customers_search ON dbo.Customers(full_name, phone, email);
CREATE INDEX IX_Employees_search ON dbo.Employees(full_name, phone, position);
CREATE INDEX IX_Rooms_status_type ON dbo.Rooms(status, room_type_id);
CREATE INDEX IX_Bookings_room_dates ON dbo.Bookings(room_id, check_in_date, check_out_date, booking_status);
CREATE INDEX IX_Bookings_customer ON dbo.Bookings(customer_id, created_at DESC);
CREATE INDEX IX_Stays_status_room ON dbo.Stays(stay_status, room_id);
CREATE INDEX IX_ServiceOrders_status ON dbo.ServiceOrders(order_status, ordered_at DESC);
CREATE INDEX IX_Invoices_status_date ON dbo.Invoices(invoice_status, issued_at DESC);
CREATE INDEX IX_Payments_invoice_status ON dbo.Payments(invoice_id, payment_status);
CREATE INDEX IX_Housekeeping_room_status ON dbo.Housekeeping(room_id, task_status);
CREATE INDEX IX_AuditLogs_entity ON dbo.AuditLogs(entity_name, entity_id, created_at DESC);
CREATE INDEX IX_Notifications_user_read ON dbo.Notifications(user_id, is_read, created_at DESC);
GO

/* ============================================================
   9. SEED DATA
============================================================ */
INSERT INTO dbo.Roles (role_code, role_name, description) VALUES
('Admin', N'Quản trị viên', N'Quản lý toàn bộ hệ thống'),
('Manager', N'Quản lý', N'Quản lý vận hành, doanh thu và báo cáo'),
('Receptionist', N'Lễ tân', N'Quản lý đặt phòng, check-in, check-out'),
('Customer', N'Khách hàng', N'Đặt phòng, gọi dịch vụ, xem hóa đơn'),
('Kitchen', N'Bếp/Dịch vụ', N'Xử lý đơn dịch vụ ăn uống'),
('Housekeeping', N'Buồng phòng', N'Dọn phòng, cập nhật phòng bẩn/bảo trì');

INSERT INTO dbo.Permissions (permission_code, module_name, action_name, description) VALUES
('users.view','Users','View',N'Xem danh sách user'),
('users.manage','Users','Manage',N'Thêm/sửa/xóa user'),
('rooms.view','Rooms','View',N'Xem phòng'),
('rooms.manage','Rooms','Manage',N'Quản lý phòng'),
('bookings.view','Bookings','View',N'Xem đặt phòng'),
('bookings.manage','Bookings','Manage',N'Quản lý đặt phòng'),
('checkin.manage','CheckIn','Manage',N'Xác nhận check-in'),
('checkout.manage','CheckOut','Manage',N'Xác nhận check-out'),
('services.view','Services','View',N'Xem dịch vụ'),
('services.manage','Services','Manage',N'Quản lý dịch vụ'),
('service_orders.manage','ServiceOrders','Manage',N'Xử lý đơn dịch vụ'),
('invoices.view','Invoices','View',N'Xem hóa đơn'),
('invoices.manage','Invoices','Manage',N'Tạo/thanh toán hóa đơn'),
('housekeeping.manage','Housekeeping','Manage',N'Quản lý dọn phòng'),
('reports.view','Reports','View',N'Xem báo cáo'),
('audit.view','Audit','View',N'Xem nhật ký hệ thống');

-- Admin full permission
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p WHERE r.role_code = 'Admin';
-- Manager almost full except users.manage/audit.view can still view reports
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p
WHERE r.role_code = 'Manager' AND p.permission_code IN ('rooms.view','rooms.manage','bookings.view','bookings.manage','services.view','services.manage','invoices.view','invoices.manage','reports.view','housekeeping.manage');
-- Receptionist
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p
WHERE r.role_code = 'Receptionist' AND p.permission_code IN ('rooms.view','bookings.view','bookings.manage','checkin.manage','checkout.manage','services.view','invoices.view','invoices.manage');
-- Customer
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p
WHERE r.role_code = 'Customer' AND p.permission_code IN ('rooms.view','bookings.view','bookings.manage','services.view','invoices.view');
-- Kitchen
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p
WHERE r.role_code = 'Kitchen' AND p.permission_code IN ('service_orders.manage','services.view','reports.view');
-- Housekeeping
INSERT INTO dbo.RolePermissions (role_id, permission_id)
SELECT r.role_id, p.permission_id FROM dbo.Roles r CROSS JOIN dbo.Permissions p
WHERE r.role_code = 'Housekeeping' AND p.permission_code IN ('rooms.view','housekeeping.manage');

DECLARE @AdminRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Admin');
DECLARE @ManagerRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Manager');
DECLARE @ReceptionistRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Receptionist');
DECLARE @CustomerRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Customer');
DECLARE @KitchenRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Kitchen');
DECLARE @HousekeepingRole INT = (SELECT role_id FROM dbo.Roles WHERE role_code = 'Housekeeping');

INSERT INTO dbo.Users (username, email, phone, password_hash, role_id, password_changed_at) VALUES
('admin1', 'admin@hotel.com', '0900000001', 'scrypt:157b24e234af131276347a5f3e097f45:667df8a76c675d93b602d61af6c3343de7795d5ab687b5b00a5e3d865255e9a3c3eba6c88ec40170668b1d9f5c920eaeccc0333bfda962b0b271471a27700535', @AdminRole, SYSUTCDATETIME()),
('manager1', 'manager@hotel.com', '0900000002', 'scrypt:c9d14c50ddff626f0c5d1de3e38b7f2a:988cc7b74968724ae007039cbfdd6efc34bab61d724dfec3df1109e35ed8b7c2283752b60435e09447a9fdb30dbe2004af843103be74322cecfd00669304f69f', @ManagerRole, SYSUTCDATETIME()),
('reception1', 'reception1@hotel.com', '0900000003', 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', @ReceptionistRole, SYSUTCDATETIME()),
('customer1', 'customer1@gmail.com', '0933444555', 'scrypt:bc610b79abf8cef2821f795aea1b981c:97bd496e844b263dca6a30d26fe155db07bc287fd90aef34c1ecaeae7e17c298893988a93fcb360c17abf53ff3f873134581a56034d2142fefade1ed5d26cd9b', @CustomerRole, SYSUTCDATETIME()),
('kitchen1', 'kitchen@hotel.com', '0900000004', 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', @KitchenRole, SYSUTCDATETIME()),
('housekeeping1', 'housekeeping@hotel.com', '0900000005', 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', @HousekeepingRole, SYSUTCDATETIME());

INSERT INTO dbo.Employees (user_id, employee_code, full_name, gender, phone, email, position, department, shift_name, hire_date, salary, dob, address) VALUES
((SELECT user_id FROM dbo.Users WHERE username='admin1'), 'EMP001', N'Nguyễn Văn Admin', N'Nam', '0900000001', 'admin@hotel.com', N'Quản trị viên', N'IT', N'Full-time', '2025-01-01', 25000000, '1995-01-01', N'Hà Nội'),
((SELECT user_id FROM dbo.Users WHERE username='manager1'), 'EMP002', N'Trần Thị Manager', N'Nữ', '0900000002', 'manager@hotel.com', N'Quản lý khách sạn', N'Operation', N'Full-time', '2025-01-01', 22000000, '1994-02-02', N'Hà Nội'),
((SELECT user_id FROM dbo.Users WHERE username='reception1'), 'EMP003', N'Lê Hoàng Reception', N'Nam', '0900000003', 'reception1@hotel.com', N'Lễ tân', N'Front Desk', N'Morning', '2025-03-01', 12000000, '1998-03-03', N'Đà Nẵng'),
((SELECT user_id FROM dbo.Users WHERE username='kitchen1'), 'EMP004', N'Phạm Văn Bếp', N'Nam', '0900000004', 'kitchen@hotel.com', N'Bếp/Dịch vụ', N'Kitchen', N'Morning', '2025-03-01', 11000000, '1997-04-04', N'Đà Nẵng'),
((SELECT user_id FROM dbo.Users WHERE username='housekeeping1'), 'EMP005', N'Ngô Thị Buồng Phòng', N'Nữ', '0900000005', 'housekeeping@hotel.com', N'Buồng phòng', N'Housekeeping', N'Afternoon', '2025-03-01', 10000000, '1999-05-05', N'Đà Nẵng');

INSERT INTO dbo.Customers (user_id, customer_code, full_name, identity_card, phone, email, gender, dob, nationality, address, loyalty_level) VALUES
((SELECT user_id FROM dbo.Users WHERE username='customer1'), 'CUS001', N'Phạm Minh Quân', '012345678901', '0933444555', 'customer1@gmail.com', N'Nam', '2000-06-15', N'Việt Nam', N'Đà Nẵng', 'Gold'),
(NULL, 'CUS002', N'Hoàng Ngọc Anh', '023456789012', '0944555666', 'anhhn@gmail.com', N'Nữ', '1999-04-20', N'Việt Nam', N'Hồ Chí Minh', 'Standard'),
(NULL, 'CUS003', N'Vũ Đức Đạt', '034567890123', '0955666777', 'datvd@gmail.com', N'Nam', '1998-11-02', N'Việt Nam', N'Huế', 'Silver');

INSERT INTO dbo.RoomTypes (type_code, type_name, base_price, capacity, bed_type, amenities, description, thumbnail_url) VALUES
('STANDARD', N'Standard Room', 900000, 2, N'1 Queen Bed', N'Wi-Fi, TV, Điều hòa, Bàn làm việc', N'Phòng tiêu chuẩn sang trọng, phù hợp lưu trú ngắn ngày.', '/assets/rooms/standard-room.svg'),
('DELUXE', N'Deluxe Room', 1400000, 2, N'1 King Bed', N'Wi-Fi, Mini bar, View phố, Breakfast', N'Phòng Deluxe hiện đại, view đẹp, đầy đủ tiện nghi.', '/assets/rooms/deluxe-room.svg'),
('PREMIUM', N'Premium Room', 1900000, 2, N'1 King Bed', N'Wi-Fi, Bồn tắm, Smart TV, Coffee', N'Phòng Premium cao cấp với không gian rộng.', '/assets/rooms/premium-room.svg'),
('EXECUTIVE', N'Executive Room', 2600000, 2, N'1 King Bed', N'Lounge, Work desk, View cao, Mini bar', N'Phòng Executive dành cho khách doanh nhân.', '/assets/rooms/executive-room.svg'),
('FAMILY', N'Family Room', 2800000, 4, N'2 Queen Beds', N'4 khách, Sofa, Kids area, Kitchenette', N'Phòng gia đình rộng rãi.', '/assets/rooms/family-room.svg'),
('SUITE', N'Suite Room', 3800000, 2, N'1 King Bed', N'Living room, Bathtub, Butler, Sea view', N'Suite cao cấp có phòng khách riêng.', '/assets/rooms/suite-room.svg'),
('PRESIDENTIAL', N'Presidential Suite', 8500000, 2, N'1 King Bed', N'VIP lounge, Private bar, Jacuzzi, Panorama', N'Hạng phòng sang trọng nhất.', '/assets/rooms/presidential-suite.svg');

INSERT INTO dbo.Rooms (room_number, room_type_id, floor_no, current_price, status, description, main_image_url) VALUES
('101', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('102', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('103', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('104', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('105', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('106', 1, 1, 900000, 'Available', N'Phòng Standard tầng 1.', '/assets/rooms/standard-room.svg'),
('201', 2, 2, 1400000, 'Booked', N'Phòng Deluxe tầng 2.', '/assets/rooms/deluxe-room.svg'),
('202', 2, 2, 1400000, 'Available', N'Phòng Deluxe tầng 2.', '/assets/rooms/deluxe-room.svg'),
('203', 2, 2, 1400000, 'Available', N'Phòng Deluxe tầng 2.', '/assets/rooms/deluxe-room.svg'),
('204', 2, 2, 1400000, 'Available', N'Phòng Deluxe tầng 2.', '/assets/rooms/deluxe-room.svg'),
('205', 3, 2, 1900000, 'Available', N'Phòng Premium tầng 2.', '/assets/rooms/premium-room.svg'),
('206', 3, 2, 1900000, 'Available', N'Phòng Premium tầng 2.', '/assets/rooms/premium-room.svg'),
('301', 5, 3, 2800000, 'Available', N'Phòng Family tầng 3.', '/assets/rooms/family-room.svg'),
('302', 5, 3, 2800000, 'Available', N'Phòng Family tầng 3.', '/assets/rooms/family-room.svg'),
('303', 5, 3, 2800000, 'Available', N'Phòng Family tầng 3.', '/assets/rooms/family-room.svg'),
('304', 5, 3, 2800000, 'Available', N'Phòng Family tầng 3.', '/assets/rooms/family-room.svg'),
('305', 5, 3, 2800000, 'Dirty', N'Phòng Family cần dọn.', '/assets/rooms/family-room.svg'),
('306', 5, 3, 2800000, 'Available', N'Phòng Family tầng 3.', '/assets/rooms/family-room.svg'),
('401', 4, 4, 2600000, 'Available', N'Phòng Executive tầng 4.', '/assets/rooms/executive-room.svg'),
('402', 4, 4, 2600000, 'Available', N'Phòng Executive tầng 4.', '/assets/rooms/executive-room.svg'),
('403', 4, 4, 2600000, 'Available', N'Phòng Executive tầng 4.', '/assets/rooms/executive-room.svg'),
('404', 6, 4, 3800000, 'Available', N'Suite tầng 4.', '/assets/rooms/suite-room.svg'),
('405', 6, 4, 3800000, 'Available', N'Suite tầng 4.', '/assets/rooms/suite-room.svg'),
('406', 7, 4, 8500000, 'Maintenance', N'Presidential Suite đang bảo trì.', '/assets/rooms/presidential-suite.svg'),
('501', 1, 5, 900000, 'Available', N'Standard tầng 5.', '/assets/rooms/standard-room.svg'),
('502', 2, 5, 1400000, 'Available', N'Deluxe tầng 5.', '/assets/rooms/deluxe-room.svg'),
('503', 3, 5, 1900000, 'Occupied', N'Premium đang sử dụng.', '/assets/rooms/premium-room.svg'),
('504', 4, 5, 2600000, 'Available', N'Executive tầng 5.', '/assets/rooms/executive-room.svg'),
('505', 6, 5, 3800000, 'Available', N'Suite tầng 5.', '/assets/rooms/suite-room.svg'),
('506', 7, 5, 8500000, 'Available', N'Presidential Suite tầng 5.', '/assets/rooms/presidential-suite.svg');

INSERT INTO dbo.ServiceCategories (category_code, category_name, description) VALUES
('FOOD', N'Food', N'Đồ ăn'),
('DRINK', N'Drink', N'Đồ uống'),
('LAUNDRY', N'Laundry', N'Giặt là'),
('SPA', N'Spa', N'Spa & thư giãn'),
('TRANSPORT', N'Transport', N'Đưa đón / thuê xe'),
('OTHER', N'Other', N'Dịch vụ khác');

INSERT INTO dbo.Services (service_category_id, service_code, service_name, price, unit_name, description) VALUES
(2, 'WATER', N'Nước suối', 15000, N'Chai', N'Nước suối 500ml'),
(3, 'LAUNDRY_SET', N'Giặt là', 30000, N'Bộ', N'Giặt là theo bộ'),
(1, 'BREAKFAST_BUFFET', N'Bữa sáng buffet', 120000, N'Suất', N'Buffet sáng tại nhà hàng tầng 2'),
(5, 'MOTORBIKE_RENTAL', N'Thuê xe máy', 150000, N'Ngày', N'Thuê xe máy theo ngày'),
(4, 'SPA_RELAX', N'Spa thư giãn', 300000, N'Lần', N'Dịch vụ spa cao cấp');

INSERT INTO dbo.Promotions (promotion_code, promotion_name, discount_type, discount_value, start_date, end_date, usage_limit) VALUES
('WELCOME10', N'Giảm 10% khách mới', 'Percent', 10, '2026-01-01', '2026-12-31', 1000),
('VIP500K', N'Giảm 500k khách VIP', 'Fixed', 500000, '2026-01-01', '2026-12-31', 200);

-- Booking mẫu tạo bằng ID động để tránh lỗi FK/IDENTITY
DECLARE @CustomerSeed INT = (SELECT customer_id FROM dbo.Customers WHERE identity_card = '012345678901');
DECLARE @RoomSeed INT = (SELECT room_id FROM dbo.Rooms WHERE room_number = '201');
IF @CustomerSeed IS NOT NULL AND @RoomSeed IS NOT NULL
BEGIN
    INSERT INTO dbo.Bookings (booking_code, customer_id, room_id, booked_by_user_id, check_in_date, check_out_date, booking_status, room_price, estimated_total, note)
    VALUES ('BK20260620001', @CustomerSeed, @RoomSeed, (SELECT user_id FROM dbo.Users WHERE username='reception1'), '2026-06-20', '2026-06-22', 'Pending', 1400000, 2800000, N'Booking mẫu');
END

INSERT INTO dbo.Housekeeping (room_id, assigned_to_employee_id, task_type, task_status, priority, maintenance_note, created_by_user_id) VALUES
((SELECT room_id FROM dbo.Rooms WHERE room_number='305'), (SELECT employee_id FROM dbo.Employees WHERE employee_code='EMP005'), 'Cleaning', 'Dirty', 'Normal', N'Phòng cần dọn sau checkout', (SELECT user_id FROM dbo.Users WHERE username='reception1')),
((SELECT room_id FROM dbo.Rooms WHERE room_number='406'), (SELECT employee_id FROM dbo.Employees WHERE employee_code='EMP005'), 'Maintenance', 'Maintenance', 'High', N'Kiểm tra điều hòa', (SELECT user_id FROM dbo.Users WHERE username='manager1'));
GO

/* ============================================================
   10. VIEWS
============================================================ */
CREATE OR ALTER VIEW dbo.v_RoomStatusSummary AS
SELECT status, COUNT(*) AS total_rooms
FROM dbo.Rooms
GROUP BY status;
GO

CREATE OR ALTER VIEW dbo.v_CurrentGuests AS
SELECT s.stay_id, s.stay_code, c.full_name AS customer_name, c.phone, r.room_number, rt.type_name,
       s.actual_check_in, s.stay_status
FROM dbo.Stays s
JOIN dbo.Customers c ON s.customer_id = c.customer_id
JOIN dbo.Rooms r ON s.room_id = r.room_id
JOIN dbo.RoomTypes rt ON r.room_type_id = rt.room_type_id
WHERE s.stay_status = 'Active';
GO

CREATE OR ALTER VIEW dbo.v_MonthlyRevenue AS
SELECT FORMAT(issued_at, 'yyyy-MM') AS revenue_month,
       SUM(total_amount) AS total_revenue,
       COUNT(*) AS invoice_count
FROM dbo.Invoices
WHERE invoice_status IN ('Issued','Paid')
GROUP BY FORMAT(issued_at, 'yyyy-MM');
GO

CREATE OR ALTER VIEW dbo.v_ServiceRevenue AS
SELECT sc.category_name, sv.service_name,
       SUM(soi.quantity) AS total_quantity,
       SUM(soi.line_total) AS total_revenue
FROM dbo.ServiceOrderItems soi
JOIN dbo.Services sv ON soi.service_id = sv.service_id
JOIN dbo.ServiceCategories sc ON sv.service_category_id = sc.service_category_id
JOIN dbo.ServiceOrders so ON soi.service_order_id = so.service_order_id
WHERE so.order_status = 'Completed'
GROUP BY sc.category_name, sv.service_name;
GO

CREATE OR ALTER VIEW dbo.v_DashboardSummary AS
SELECT
    (SELECT COUNT(*) FROM dbo.Rooms) AS total_rooms,
    (SELECT COUNT(*) FROM dbo.Rooms WHERE status = 'Available') AS available_rooms,
    (SELECT COUNT(*) FROM dbo.Rooms WHERE status = 'Booked') AS booked_rooms,
    (SELECT COUNT(*) FROM dbo.Rooms WHERE status = 'Occupied') AS occupied_rooms,
    (SELECT COUNT(*) FROM dbo.Rooms WHERE status = 'Dirty') AS dirty_rooms,
    (SELECT COUNT(*) FROM dbo.Rooms WHERE status = 'Maintenance') AS maintenance_rooms,
    (SELECT COUNT(*) FROM dbo.Stays WHERE stay_status = 'Active') AS current_guests,
    (SELECT COUNT(*) FROM dbo.Bookings WHERE booking_status IN ('Pending','Confirmed')) AS active_bookings,
    (SELECT ISNULL(SUM(total_amount),0) FROM dbo.Invoices WHERE invoice_status = 'Paid') AS total_revenue;
GO

/* ============================================================
   11. STORED PROCEDURES
============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_WriteAuditLog
    @UserId INT = NULL,
    @ActionType VARCHAR(60),
    @EntityName VARCHAR(80),
    @EntityId INT = NULL,
    @OldValue NVARCHAR(MAX) = NULL,
    @NewValue NVARCHAR(MAX) = NULL,
    @IpAddress VARCHAR(45) = NULL,
    @UserAgent NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.AuditLogs (user_id, action_type, entity_name, entity_id, old_value, new_value, ip_address, user_agent)
    VALUES (@UserId, @ActionType, @EntityName, @EntityId, @OldValue, @NewValue, @IpAddress, @UserAgent);
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_SearchAvailableRooms
    @CheckInDate DATE,
    @CheckOutDate DATE,
    @RoomTypeId INT = NULL,
    @Capacity INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @CheckOutDate <= @CheckInDate
    BEGIN
        THROW 50001, N'Ngày trả phải lớn hơn ngày nhận.', 1;
    END;

    SELECT r.room_id, r.room_number, r.floor_no, r.status,
           rt.room_type_id, rt.type_name, rt.capacity,
           ISNULL(r.current_price, rt.base_price) AS price_per_night,
           rt.description, r.main_image_url
    FROM dbo.Rooms r
    JOIN dbo.RoomTypes rt ON r.room_type_id = rt.room_type_id
    WHERE r.is_active = 1
      AND r.status = 'Available'
      AND (@RoomTypeId IS NULL OR r.room_type_id = @RoomTypeId)
      AND (@Capacity IS NULL OR rt.capacity >= @Capacity)
      AND NOT EXISTS (
          SELECT 1
          FROM dbo.Bookings b
          WHERE b.room_id = r.room_id
            AND b.booking_status IN ('Pending','Confirmed','Checked-in')
            AND @CheckInDate < b.check_out_date
            AND @CheckOutDate > b.check_in_date
      )
    ORDER BY r.floor_no, r.room_number;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CreateBooking
    @CustomerId INT,
    @RoomId INT,
    @CheckInDate DATE,
    @CheckOutDate DATE,
    @BookedByUserId INT = NULL,
    @PromotionCode VARCHAR(40) = NULL,
    @Note NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @CheckOutDate <= @CheckInDate
        THROW 50002, N'Ngày trả phải lớn hơn ngày nhận.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE customer_id = @CustomerId AND status = 'Active')
        THROW 50003, N'Khách hàng không hợp lệ.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.Rooms WHERE room_id = @RoomId AND status = 'Available' AND is_active = 1)
        THROW 50004, N'Phòng không khả dụng.', 1;

    IF EXISTS (
        SELECT 1 FROM dbo.Bookings
        WHERE room_id = @RoomId
          AND booking_status IN ('Pending','Confirmed','Checked-in')
          AND @CheckInDate < check_out_date
          AND @CheckOutDate > check_in_date
    )
        THROW 50005, N'Phòng đã được đặt trong khoảng thời gian này.', 1;

    DECLARE @Price DECIMAL(12,2) = (
        SELECT ISNULL(r.current_price, rt.base_price)
        FROM dbo.Rooms r JOIN dbo.RoomTypes rt ON r.room_type_id = rt.room_type_id
        WHERE r.room_id = @RoomId
    );
    DECLARE @Nights INT = DATEDIFF(DAY, @CheckInDate, @CheckOutDate);
    DECLARE @PromotionId INT = NULL;
    DECLARE @Discount DECIMAL(12,2) = 0;
    DECLARE @EstimatedTotal DECIMAL(12,2) = @Price * @Nights;

    IF @PromotionCode IS NOT NULL
    BEGIN
        SELECT @PromotionId = promotion_id,
               @Discount = CASE WHEN discount_type = 'Percent' THEN @EstimatedTotal * discount_value / 100 ELSE discount_value END
        FROM dbo.Promotions
        WHERE promotion_code = @PromotionCode AND status = 'Active'
          AND SYSUTCDATETIME() BETWEEN start_date AND end_date;
    END;

    SET @EstimatedTotal = CASE WHEN @EstimatedTotal - @Discount < 0 THEN 0 ELSE @EstimatedTotal - @Discount END;

    BEGIN TRANSACTION;
        DECLARE @BookingCode VARCHAR(30) = CONCAT('BK', FORMAT(SYSUTCDATETIME(), 'yyyyMMddHHmmssfff'));
        INSERT INTO dbo.Bookings (booking_code, customer_id, room_id, promotion_id, booked_by_user_id, check_in_date, check_out_date, booking_status, room_price, estimated_total, note)
        VALUES (@BookingCode, @CustomerId, @RoomId, @PromotionId, @BookedByUserId, @CheckInDate, @CheckOutDate, 'Pending', @Price, @EstimatedTotal, @Note);

        DECLARE @BookingId INT = SCOPE_IDENTITY();
        UPDATE dbo.Rooms SET status = 'Booked', updated_at = SYSUTCDATETIME() WHERE room_id = @RoomId;
        EXEC dbo.sp_WriteAuditLog @BookedByUserId, 'BookingCreated', 'Bookings', @BookingId, NULL, @BookingCode;
        SELECT * FROM dbo.Bookings WHERE booking_id = @BookingId;
    COMMIT TRANSACTION;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CheckInBooking
    @BookingId INT,
    @UserId INT = NULL,
    @RegistrationNote NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @CustomerId INT, @RoomId INT, @Status VARCHAR(20);
    SELECT @CustomerId = customer_id, @RoomId = room_id, @Status = booking_status
    FROM dbo.Bookings WHERE booking_id = @BookingId;

    IF @CustomerId IS NULL THROW 50006, N'Booking không tồn tại.', 1;
    IF @Status NOT IN ('Pending','Confirmed') THROW 50007, N'Booking không thể check-in.', 1;

    BEGIN TRANSACTION;
        UPDATE dbo.Bookings SET booking_status = 'Checked-in', updated_at = SYSUTCDATETIME() WHERE booking_id = @BookingId;
        UPDATE dbo.Rooms SET status = 'Occupied', updated_at = SYSUTCDATETIME() WHERE room_id = @RoomId;

        DECLARE @StayCode VARCHAR(30) = CONCAT('ST', FORMAT(SYSUTCDATETIME(), 'yyyyMMddHHmmssfff'));
        INSERT INTO dbo.Stays (stay_code, booking_id, customer_id, room_id, checked_in_by, registration_note)
        VALUES (@StayCode, @BookingId, @CustomerId, @RoomId, @UserId, @RegistrationNote);

        DECLARE @StayId INT = SCOPE_IDENTITY();
        EXEC dbo.sp_WriteAuditLog @UserId, 'CheckIn', 'Stays', @StayId, NULL, @StayCode;
        SELECT * FROM dbo.Stays WHERE stay_id = @StayId;
    COMMIT TRANSACTION;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CreateServiceOrder
    @StayId INT,
    @ServiceId INT,
    @Quantity INT,
    @RequestedByUserId INT = NULL,
    @OrderNote NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Quantity <= 0 THROW 50008, N'Số lượng dịch vụ phải lớn hơn 0.', 1;

    DECLARE @CustomerId INT, @RoomId INT, @UnitPrice DECIMAL(12,2);
    SELECT @CustomerId = customer_id, @RoomId = room_id FROM dbo.Stays WHERE stay_id = @StayId AND stay_status = 'Active';
    SELECT @UnitPrice = price FROM dbo.Services WHERE service_id = @ServiceId AND is_active = 1;

    IF @CustomerId IS NULL THROW 50009, N'Stay không hợp lệ hoặc đã kết thúc.', 1;
    IF @UnitPrice IS NULL THROW 50010, N'Dịch vụ không hợp lệ.', 1;

    BEGIN TRANSACTION;
        DECLARE @OrderCode VARCHAR(30) = CONCAT('SO', FORMAT(SYSUTCDATETIME(), 'yyyyMMddHHmmssfff'));
        INSERT INTO dbo.ServiceOrders (order_code, stay_id, customer_id, room_id, requested_by_user_id, order_status, order_note, total_amount)
        VALUES (@OrderCode, @StayId, @CustomerId, @RoomId, @RequestedByUserId, 'Ordered', @OrderNote, @Quantity * @UnitPrice);

        DECLARE @OrderId INT = SCOPE_IDENTITY();
        INSERT INTO dbo.ServiceOrderItems (service_order_id, service_id, quantity, unit_price)
        VALUES (@OrderId, @ServiceId, @Quantity, @UnitPrice);

        INSERT INTO dbo.Notifications (role_id, title, message, notification_type, reference_type, reference_id)
        SELECT role_id, N'Đơn dịch vụ mới', CONCAT(N'Có đơn dịch vụ mới: ', @OrderCode), 'ServiceOrder', 'ServiceOrders', @OrderId
        FROM dbo.Roles WHERE role_code IN ('Kitchen','Receptionist');

        EXEC dbo.sp_WriteAuditLog @RequestedByUserId, 'ServiceOrdered', 'ServiceOrders', @OrderId, NULL, @OrderCode;
        SELECT * FROM dbo.ServiceOrders WHERE service_order_id = @OrderId;
    COMMIT TRANSACTION;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CheckOutStay
    @StayId INT,
    @UserId INT = NULL,
    @PaymentMethod VARCHAR(30) = 'Cash'
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @BookingId INT, @CustomerId INT, @RoomId INT, @CheckIn DATETIME2, @StayStatus VARCHAR(20);
    SELECT @BookingId = booking_id, @CustomerId = customer_id, @RoomId = room_id, @CheckIn = actual_check_in, @StayStatus = stay_status
    FROM dbo.Stays WHERE stay_id = @StayId;

    IF @BookingId IS NULL THROW 50011, N'Stay không tồn tại.', 1;
    IF @StayStatus <> 'Active' THROW 50012, N'Stay không còn active.', 1;

    DECLARE @Nights INT = DATEDIFF(DAY, CAST(@CheckIn AS DATE), CAST(SYSUTCDATETIME() AS DATE));
    IF @Nights < 1 SET @Nights = 1;

    DECLARE @RoomPrice DECIMAL(12,2) = (SELECT room_price FROM dbo.Bookings WHERE booking_id = @BookingId);
    DECLARE @RoomCharge DECIMAL(12,2) = @RoomPrice * @Nights;
    DECLARE @ServiceCharge DECIMAL(12,2) = ISNULL((SELECT SUM(total_amount) FROM dbo.ServiceOrders WHERE stay_id = @StayId AND order_status = 'Completed'), 0);
    DECLARE @VATRate DECIMAL(5,2) = 8;
    DECLARE @VATAmount DECIMAL(12,2) = (@RoomCharge + @ServiceCharge) * @VATRate / 100;
    DECLARE @Total DECIMAL(12,2) = @RoomCharge + @ServiceCharge + @VATAmount;

    BEGIN TRANSACTION;
        DECLARE @InvoiceCode VARCHAR(30) = CONCAT('INV', FORMAT(SYSUTCDATETIME(), 'yyyyMMddHHmmssfff'));
        INSERT INTO dbo.Invoices (invoice_code, stay_id, booking_id, customer_id, generated_by_user_id, room_charge, service_charge, vat_rate, vat_amount, total_amount, invoice_status, paid_at)
        VALUES (@InvoiceCode, @StayId, @BookingId, @CustomerId, @UserId, @RoomCharge, @ServiceCharge, @VATRate, @VATAmount, @Total, 'Paid', SYSUTCDATETIME());

        DECLARE @InvoiceId INT = SCOPE_IDENTITY();
        INSERT INTO dbo.InvoiceDetails (invoice_id, detail_type, reference_id, description, quantity, unit_price)
        VALUES (@InvoiceId, 'Room', @RoomId, N'Tiền phòng', @Nights, @RoomPrice),
               (@InvoiceId, 'VAT', NULL, N'Thuế VAT', 1, @VATAmount);

        INSERT INTO dbo.Payments (payment_code, invoice_id, amount, payment_method, payment_status, paid_by_user_id, paid_at)
        VALUES (CONCAT('PAY', FORMAT(SYSUTCDATETIME(), 'yyyyMMddHHmmssfff')), @InvoiceId, @Total, @PaymentMethod, 'Paid', @UserId, SYSUTCDATETIME());

        UPDATE dbo.Stays SET stay_status = 'Completed', actual_check_out = SYSUTCDATETIME(), checked_out_by = @UserId, updated_at = SYSUTCDATETIME() WHERE stay_id = @StayId;
        UPDATE dbo.Bookings SET booking_status = 'Checked-out', updated_at = SYSUTCDATETIME() WHERE booking_id = @BookingId;
        UPDATE dbo.Rooms SET status = 'Dirty', updated_at = SYSUTCDATETIME() WHERE room_id = @RoomId;

        INSERT INTO dbo.Housekeeping (room_id, task_type, task_status, priority, maintenance_note, created_by_user_id)
        VALUES (@RoomId, 'Cleaning', 'Dirty', 'Normal', N'Tự động tạo sau check-out', @UserId);

        INSERT INTO dbo.Notifications (role_id, title, message, notification_type, reference_type, reference_id)
        SELECT role_id, N'Phòng cần dọn', CONCAT(N'Phòng cần dọn sau check-out: ', (SELECT room_number FROM dbo.Rooms WHERE room_id = @RoomId)), 'Housekeeping', 'Rooms', @RoomId
        FROM dbo.Roles WHERE role_code = 'Housekeeping';

        EXEC dbo.sp_WriteAuditLog @UserId, 'CheckOut', 'Invoices', @InvoiceId, NULL, @InvoiceCode;
        SELECT * FROM dbo.Invoices WHERE invoice_id = @InvoiceId;
    COMMIT TRANSACTION;
END;
GO

PRINT 'HSRM full database module created successfully.';
GO
