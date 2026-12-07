require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');
const { User, Court, Booking } = require('../models');

async function seedAll() {
  await sequelize.authenticate();
  await sequelize.sync();

  const seedUsersData = [
    {
      full_name: 'Trần Tùng Quang (Admin)',
      email: 'admin@datsan.vn',
      password_hash: await bcrypt.hash('Admin@123', 10),
      phone: '0901234567',
      address: 'Hà Đông, Hà Nội',
      role: 'admin',
      status: 'active',
    },
    {
      full_name: 'Nguyễn Minh Chủ Sân',
      email: 'owner@datsan.vn',
      password_hash: await bcrypt.hash('Owner@123', 10),
      phone: '0912345678',
      address: 'Cầu Giấy, Hà Nội',
      role: 'owner',
      status: 'active',
    },
    {
      full_name: 'Hoàng Hữu Hải Đăng',
      email: 'customer@datsan.vn',
      password_hash: await bcrypt.hash('Customer@123', 10),
      phone: '0987654321',
      address: 'Quận 5, TP.HCM',
      role: 'customer',
      status: 'active',
    },
  ];

  const users = [];
  for (const item of seedUsersData) {
    const [u] = await User.findOrCreate({
      where: { email: item.email },
      defaults: item,
    });
    users.push(u);
  }

  const seedCourtsData = [
    {
      owner_id: users[1].id,
      code: 'COURT-CL-01',
      name: 'Sân Cầu Lông Số 1',
      sportType: 'Cầu Lông',
      location: 'Xa La, Hà Đông, Hà Nội',
      description: 'Thảm PVC tiêu chuẩn thi đấu, hệ thống đèn LED chống chói.',
      pricePerHour: 100000,
      status: 'active',
      approval_status: 'approved',
    },
    {
      owner_id: users[1].id,
      code: 'COURT-PB-02',
      name: 'Sân Pickleball Premium',
      sportType: 'Pickleball',
      location: 'Số 1 Trần Hưng Đạo, Hà Nội',
      description: 'Mặt sân ngoài trời & mái che thoáng mát, có chỗ gửi xe.',
      pricePerHour: 150000,
      status: 'active',
      approval_status: 'approved',
    },
    {
      owner_id: users[1].id,
      code: 'COURT-BD-03',
      name: 'Sân Bóng Đá Mini 7 Người',
      sportType: 'Bóng Đá',
      location: 'Mỗ Lao, Hà Đông, Hà Nội',
      description: 'Cỏ nhân tạo thế hệ mới, lưới chắn bóng cao, phòng thay đồ.',
      pricePerHour: 300000,
      status: 'active',
      approval_status: 'approved',
    },
    {
      owner_id: users[1].id,
      code: 'COURT-BD-04',
      name: 'Sân Bóng Đá Mini 5 Người',
      sportType: 'Bóng Đá',
      location: 'Quận 5, TP.HCM',
      description: 'Sân bóng phong trào thuận tiện đi lại, hỗ trợ đặt giờ linh hoạt.',
      pricePerHour: 200000,
      status: 'maintenance',
      approval_status: 'approved',
    },
  ];

  const courts = [];
  for (const cData of seedCourtsData) {
    const [c] = await Court.findOrCreate({
      where: { code: cData.code },
      defaults: cData,
    });
    courts.push(c);
  }

  const existingBookingsCount = await Booking.count();
  if (existingBookingsCount === 0 && courts.length > 0 && users.length > 0) {
    const today = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const fmtDate = (offsetDays) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offsetDays);
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    };

    const sampleBookings = [
      {
        booking_code: 'BK-SEED-001',
        user_id: users[2].id,
        court_id: courts[0].id,
        customerName: users[2].full_name,
        phone: users[2].phone,
        date: fmtDate(0),
        startTime: '18:00',
        endTime: '19:00',
        totalPrice: courts[0].pricePerHour,
        paymentMethod: 'deposit',
        status: 'Confirmed',
      },
      {
        booking_code: 'BK-SEED-002',
        user_id: users[2].id,
        court_id: courts[1].id,
        customerName: users[2].full_name,
        phone: users[2].phone,
        date: fmtDate(0),
        startTime: '19:00',
        endTime: '20:00',
        totalPrice: courts[1].pricePerHour,
        paymentMethod: 'at_court',
        status: 'Pending',
      },
      {
        booking_code: 'BK-SEED-003',
        user_id: users[2].id,
        court_id: courts[2].id,
        customerName: users[2].full_name,
        phone: users[2].phone,
        date: fmtDate(-1),
        startTime: '17:00',
        endTime: '18:00',
        totalPrice: courts[2].pricePerHour,
        paymentMethod: 'deposit',
        status: 'Completed',
      },
      {
        booking_code: 'BK-SEED-004',
        user_id: users[2].id,
        court_id: courts[0].id,
        customerName: users[2].full_name,
        phone: users[2].phone,
        date: fmtDate(-3),
        startTime: '08:00',
        endTime: '09:00',
        totalPrice: courts[0].pricePerHour,
        paymentMethod: 'at_court',
        status: 'Cancelled',
      },
    ];

    await Booking.bulkCreate(sampleBookings);
  }

  console.log('✅ Seed dữ liệu hoàn tất (Users, Courts, Bookings).');
}

if (require.main === module) {
  seedAll()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Lỗi seed:', err);
      process.exit(1);
    });
}

module.exports = { seedAll };
