const { Op } = require('sequelize');
const { Booking, Court, User } = require('../models');

const DEFAULT_HOURS = Array.from({ length: 16 }, (_, i) => {
  const h = i + 6;
  const start = `${String(h).padStart(2, '0')}:00`;
  const end = `${String(h + 1).padStart(2, '0')}:00`;
  return { startTime: start, endTime: end };
});

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function overlaps(startA, endA, startB, endB) {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);
}

async function getAvailableSlots(req, res) {
  try {
    const { courtId, date } = req.query;
    if (!courtId || !date) {
      return res.status(400).json({ message: 'Thiếu courtId hoặc date' });
    }

    const court = await Court.findByPk(courtId);
    if (!court) {
      return res.status(404).json({ message: 'Không tìm thấy sân' });
    }

    const booked = await Booking.findAll({
      where: {
        court_id: court.id,
        date: String(date),
        status: { [Op.ne]: 'Cancelled' },
      },
    });

    const slots = DEFAULT_HOURS.map(({ startTime, endTime }) => {
      const isBooked = booked.some((b) => overlaps(startTime, endTime, b.startTime, b.endTime));
      const isAvailable = court.status === 'active' && !isBooked;
      return {
        startTime,
        endTime,
        price: court.pricePerHour,
        available: isAvailable,
        status: court.status !== 'active' ? 'maintenance' : isBooked ? 'booked' : 'available',
      };
    });

    return res.json(slots);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi lấy khung giờ trống', error: error.message });
  }
}

async function createBooking(req, res) {
  try {
    const {
      courtId,
      date,
      startTime,
      endTime,
      totalPrice,
      customerName,
      phone,
      playerCount,
      note,
      paymentMethod = 'at_court',
      addons = [],
    } = req.body;

    const court = await Court.findByPk(courtId);
    if (!court) {
      return res.status(404).json({ message: 'Không tìm thấy sân' });
    }
    if (court.status !== 'active') {
      return res.status(400).json({ message: 'Sân đang bảo trì, không thể đặt' });
    }

    if (!date || !startTime || !endTime || toMinutes(endTime) <= toMinutes(startTime)) {
      return res.status(400).json({ message: 'Khung giờ đặt sân không hợp lệ' });
    }

    const existingBookings = await Booking.findAll({
      where: {
        court_id: court.id,
        date: String(date),
        status: { [Op.ne]: 'Cancelled' },
      },
    });

    const conflict = existingBookings.some((b) => overlaps(startTime, endTime, b.startTime, b.endTime));
    if (conflict) {
      return res.status(409).json({ message: 'Khung giờ này đã được đặt, vui lòng chọn khung giờ khác' });
    }

    const userId = req.user ? req.user.id : 1;
    const booking_code = `DS-${Date.now().toString(36).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const computedHours = Math.max((toMinutes(endTime) - toMinutes(startTime)) / 60, 0.5);
    const computedPrice =
      totalPrice !== undefined && Number(totalPrice) > 0
        ? Math.round(Number(totalPrice))
        : Math.round(computedHours * court.pricePerHour);

    const booking = await Booking.create({
      booking_code,
      user_id: userId,
      court_id: court.id,
      customerName: customerName || (req.user ? req.user.full_name : 'Khách đặt sân'),
      phone: phone || (req.user ? req.user.phone : '0900000000'),
      date: String(date),
      startTime: String(startTime),
      endTime: String(endTime),
      playerCount: Number(playerCount) || 4,
      totalPrice: computedPrice,
      paymentMethod,
      addonsJson: JSON.stringify(Array.isArray(addons) ? addons : []),
      note: note || null,
      status: paymentMethod === 'deposit' ? 'Confirmed' : 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Đặt sân thành công',
      data: booking,
      booking,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi tạo đơn đặt sân', error: error.message });
  }
}

async function listBookings(req, res) {
  try {
    const { status, date, userId } = req.query;
    const where = {};
    if (status && status !== 'all') where.status = status;
    if (date) where.date = String(date);
    if (userId) where.user_id = Number(userId);
    else if (req.user && req.user.role === 'customer') where.user_id = req.user.id;

    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Court, as: 'court', attributes: ['id', 'name', 'sportType', 'location', 'pricePerHour'] },
        { model: User, as: 'user', attributes: ['id', 'full_name', 'email', 'phone'] },
      ],
      order: [['date', 'DESC'], ['startTime', 'DESC'], ['id', 'DESC']],
    });

    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi lấy danh sách đặt sân', error: error.message });
  }
}

async function getBookingHistory(req, res) {
  try {
    const { userId, status, page = 1, limit = 10 } = req.query;
    const where = {};

    const targetUserId = userId ? Number(userId) : req.user ? req.user.id : null;
    if (targetUserId && (!req.user || req.user.role !== 'admin')) {
      where.user_id = targetUserId;
    } else if (targetUserId) {
      where.user_id = targetUserId;
    }
    if (status && status !== 'all') where.status = status;

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const { count, rows } = await Booking.findAndCountAll({
      where,
      include: [{ model: Court, as: 'court', attributes: ['id', 'name', 'sportType', 'location'] }],
      order: [['date', 'DESC'], ['startTime', 'DESC'], ['id', 'DESC']],
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
    });

    return res.json({
      items: rows,
      bookings: rows,
      total: count,
      page: pageNum,
      totalPages: Math.max(Math.ceil(count / limitNum), 1),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi lấy lịch sử đặt sân', error: error.message });
  }
}

async function cancelBooking(req, res) {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân' });
    booking.status = 'Cancelled';
    await booking.save();
    return res.json({ success: true, message: 'Đã hủy lượt đặt sân', data: booking });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi hủy đặt sân', error: error.message });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân' });
    booking.status = status;
    await booking.save();
    return res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: booking });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi cập nhật trạng thái', error: error.message });
  }
}

module.exports = {
  getAvailableSlots,
  createBooking,
  listBookings,
  getBookingHistory,
  cancelBooking,
  updateBookingStatus,
};
