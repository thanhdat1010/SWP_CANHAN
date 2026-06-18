export const mockData = {
  accounts: [
    { account_id: 1, username: 'admin1', password: 'scrypt:157b24e234af131276347a5f3e097f45:667df8a76c675d93b602d61af6c3343de7795d5ab687b5b00a5e3d865255e9a3c3eba6c88ec40170668b1d9f5c920eaeccc0333bfda962b0b271471a27700535', role: 'Admin', email: 'admin@hotel.com' },
    { account_id: 2, username: 'manager1', password: 'scrypt:c9d14c50ddff626f0c5d1de3e38b7f2a:988cc7b74968724ae007039cbfdd6efc34bab61d724dfec3df1109e35ed8b7c2283752b60435e09447a9fdb30dbe2004af843103be74322cecfd00669304f69f', role: 'Manager', email: 'manager@hotel.com' },
    { account_id: 3, username: 'reception1', password: 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', role: 'Employee', email: 'reception1@hotel.com' },
    { account_id: 4, username: 'customer1', password: 'scrypt:bc610b79abf8cef2821f795aea1b981c:97bd496e844b263dca6a30d26fe155db07bc287fd90aef34c1ecaeae7e17c298893988a93fcb360c17abf53ff3f873134581a56034d2142fefade1ed5d26cd9b', role: 'Customer', email: 'customer1@gmail.com' },
    { account_id: 5, username: 'kitchen1', password: 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', role: 'Kitchen', email: 'kitchen@hotel.com' },
    { account_id: 6, username: 'housekeeping1', password: 'scrypt:eff95901093399c3edc5da49c52c52af:c4ccc546cc308fc7bec5f42252771ffcb9ca77eded8739c22fdf43ac69aa12649c3958c443387ea099a894e18a3a7bcf9431d0304f5591a684a1c41af48b2edb', role: 'Housekeeping', email: 'housekeeping@hotel.com' },
  ],
  employees: [
    { employee_id: 1, account_id: 1, full_name: 'Nguyễn Văn Admin', gender: 'Nam', phone: '0900000001', email: 'admin@hotel.com', position: 'Quản trị viên', dob: '1995-01-01', address: 'Hà Nội', avatar: '' },
    { employee_id: 2, account_id: 2, full_name: 'Trần Thị Manager', gender: 'Nữ', phone: '0900000002', email: 'manager@hotel.com', position: 'Quản lý khách sạn', dob: '1994-02-02', address: 'Hà Nội', avatar: '' },
    { employee_id: 3, account_id: 3, full_name: 'Lê Hoàng Reception', gender: 'Nam', phone: '0900000003', email: 'reception1@hotel.com', position: 'Lễ tân', dob: '1998-03-03', address: 'Hà Nội', avatar: '' },
    { employee_id: 4, account_id: 5, full_name: 'Nguyễn Bếp Chính', gender: 'Nam', phone: '0900000004', email: 'kitchen@hotel.com', position: 'Bếp', dob: '1993-04-04', address: 'Hà Nội', avatar: '' },
    { employee_id: 5, account_id: 6, full_name: 'Trần Buồng Phòng', gender: 'Nữ', phone: '0900000005', email: 'housekeeping@hotel.com', position: 'Buồng phòng', dob: '1996-05-05', address: 'Hà Nội', avatar: '' },
  ],
  customers: [
    { customer_id: 1, account_id: 4, full_name: 'Phạm Minh Quân', identity_card: '012345678901', phone: '0933444555', email: 'customer1@gmail.com', gender: 'Nam', dob: '2000-06-15', address: 'Đà Nẵng', avatar: '' },
  ],
  roomTypes: [
    { room_type_id: 1, type_name: 'Standard Room', price_per_night: 900000, capacity: 2, description: 'Phòng tiêu chuẩn sang trọng, phù hợp khách công tác hoặc lưu trú ngắn ngày.' },
    { room_type_id: 2, type_name: 'Deluxe Room', price_per_night: 1400000, capacity: 2, description: 'Phòng Deluxe hiện đại, view đẹp, đầy đủ tiện nghi 4 sao.' },
    { room_type_id: 3, type_name: 'Premium Room', price_per_night: 1900000, capacity: 2, description: 'Phòng Premium cao cấp với không gian rộng và nội thất tinh tế.' },
    { room_type_id: 4, type_name: 'Executive Room', price_per_night: 2600000, capacity: 2, description: 'Phòng Executive dành cho khách doanh nhân, có khu vực làm việc riêng.' },
    { room_type_id: 5, type_name: 'Family Room', price_per_night: 2800000, capacity: 4, description: 'Phòng gia đình rộng rãi, phù hợp nhóm bạn và gia đình nhỏ.' },
    { room_type_id: 6, type_name: 'Suite Room', price_per_night: 3800000, capacity: 2, description: 'Suite cao cấp có phòng khách riêng, bồn tắm và dịch vụ ưu tiên.' },
    { room_type_id: 7, type_name: 'Presidential Suite', price_per_night: 8500000, capacity: 2, description: 'Hạng phòng sang trọng nhất với không gian VIP và dịch vụ đặc quyền.' },
  ],
  rooms: [
    { room_id: 1, room_number: '101', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 2, room_number: '102', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 3, room_number: '103', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 4, room_number: '104', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 5, room_number: '105', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 6, room_number: '106', status: 'Available', room_type_id: 1, floor: 1 },
    { room_id: 7, room_number: '201', status: 'Booked', room_type_id: 2, floor: 2 },
    { room_id: 8, room_number: '202', status: 'Available', room_type_id: 2, floor: 2 },
    { room_id: 9, room_number: '203', status: 'Available', room_type_id: 2, floor: 2 },
    { room_id: 10, room_number: '204', status: 'Available', room_type_id: 2, floor: 2 },
    { room_id: 11, room_number: '205', status: 'Available', room_type_id: 3, floor: 2 },
    { room_id: 12, room_number: '206', status: 'Available', room_type_id: 3, floor: 2 },
    { room_id: 13, room_number: '301', status: 'Available', room_type_id: 5, floor: 3 },
    { room_id: 14, room_number: '302', status: 'Available', room_type_id: 5, floor: 3 },
    { room_id: 15, room_number: '303', status: 'Available', room_type_id: 5, floor: 3 },
    { room_id: 16, room_number: '304', status: 'Available', room_type_id: 5, floor: 3 },
    { room_id: 17, room_number: '305', status: 'Dirty', room_type_id: 5, floor: 3 },
    { room_id: 18, room_number: '306', status: 'Available', room_type_id: 5, floor: 3 },
    { room_id: 19, room_number: '401', status: 'Available', room_type_id: 4, floor: 4 },
    { room_id: 20, room_number: '402', status: 'Available', room_type_id: 4, floor: 4 },
    { room_id: 21, room_number: '403', status: 'Available', room_type_id: 4, floor: 4 },
    { room_id: 22, room_number: '404', status: 'Available', room_type_id: 6, floor: 4 },
    { room_id: 23, room_number: '405', status: 'Available', room_type_id: 6, floor: 4 },
    { room_id: 24, room_number: '406', status: 'Maintenance', room_type_id: 7, floor: 4 },
    { room_id: 25, room_number: '501', status: 'Available', room_type_id: 1, floor: 5 },
    { room_id: 26, room_number: '502', status: 'Available', room_type_id: 2, floor: 5 },
    { room_id: 27, room_number: '503', status: 'Occupied', room_type_id: 3, floor: 5 },
    { room_id: 28, room_number: '504', status: 'Available', room_type_id: 4, floor: 5 },
    { room_id: 29, room_number: '505', status: 'Available', room_type_id: 6, floor: 5 },
    { room_id: 30, room_number: '506', status: 'Available', room_type_id: 7, floor: 5 },
  ],
  bookings: [
    { booking_id: 1, customer_id: 1, room_id: 7, booking_date: '2026-06-16', expected_check_in: '2026-06-20', expected_check_out: '2026-06-22', status: 'Pending' },
  ],
  stays: [],
  services: [
    { service_id: 1, service_name: 'Nước suối', price: 15000, description: 'Nước suối 500ml' },
    { service_id: 2, service_name: 'Giặt là', price: 30000, description: 'Giặt là theo bộ' },
    { service_id: 3, service_name: 'Bữa sáng buffet', price: 120000, description: 'Buffet sáng tại nhà hàng tầng 2' },
    { service_id: 4, service_name: 'Thuê xe máy', price: 150000, description: 'Thuê xe máy theo ngày' },
  ],
  serviceUsages: [],
  invoices: [],
  auditLogs: [],
}

export function getNextId(items, field) {
  return items.length ? Math.max(...items.map((item) => Number(item[field]) || 0)) + 1 : 1
}

export function normalizeDate(value) {
  if (!value) return ''
  return new Date(value).toISOString().slice(0, 10)
}
