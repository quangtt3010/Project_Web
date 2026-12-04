import Booking from "../models/Booking.js";

// GET /api/bookings/history?userId=...&status=...&page=1&limit=10
export const getBookingHistory = async (req, res, next) => {
  try {
    const { userId, status, page = 1, limit = 10 } = req.query;
    if (!userId) return res.status(400).json({ message: "Thiếu userId" });

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.max(Number(limit) || 10, 1);

    const filter = { user: userId }; // sau này đổi thành req.user.id khi có JWT
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .populate("court", "name sportType location") // lấy thông tin sân qua quan hệ
        .sort({ date: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page: pageNum,
      totalPages: Math.max(Math.ceil(total / limitNum), 1),
    });
  } catch (e) {
    next(e);
  }
};
