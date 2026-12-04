import Booking from "../models/Booking.js";
import Court from "../models/Court.js";
import User from "../models/User.js";

const TZ = "Asia/Ho_Chi_Minh";

// Tính khoảng thời gian + cách gom nhóm biểu đồ theo lựa chọn
const getRange = (range) => {
  const from = new Date();
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  from.setHours(0, 0, 0, 0);
  let format = "%d/%m";
  if (range === "7d") from.setDate(from.getDate() - 6);
  else if (range === "1y") { from.setFullYear(from.getFullYear() - 1); format = "%m/%Y"; }
  else if (range === "today") format = "%H:00";
  else from.setDate(from.getDate() - 29); // mặc định 30 ngày
  return { from, to, format };
};

// GET /api/stats/dashboard?range=today|7d|30d|1y
export const getDashboard = async (req, res, next) => {
  try {
    const { from, to, format } = getRange(req.query.range);
    const inRange = { date: { $gte: from, $lte: to } };

    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(); dayEnd.setHours(23, 59, 59, 999);

    const [totalBookings, totalCourts, totalUsers, todayBookings, pending, revenueAgg, series, bySport] =
      await Promise.all([
        Booking.countDocuments({ ...inRange, status: { $ne: "cancelled" } }),
        Court.countDocuments(),
        User.countDocuments(),
        Booking.countDocuments({ date: { $gte: dayStart, $lte: dayEnd }, status: { $ne: "cancelled" } }),
        Booking.countDocuments({ status: "pending" }),
        Booking.aggregate([
          { $match: { ...inRange, status: { $in: ["confirmed", "completed"] } } },
          { $group: { _id: null, total: { $sum: "$totalPrice" } } },
        ]),
        // Doanh thu theo thời gian
        Booking.aggregate([
          { $match: { ...inRange, status: { $in: ["confirmed", "completed"] } } },
          { $group: { _id: { $dateToString: { format, date: "$date", timezone: TZ } }, value: { $sum: "$totalPrice" }, sort: { $min: "$date" } } },
          { $sort: { sort: 1 } },
        ]),
        // Số lượt đặt theo loại sân (dùng quan hệ Booking → Court)
        Booking.aggregate([
          { $match: { ...inRange, status: { $ne: "cancelled" } } },
          { $lookup: { from: "courts", localField: "court", foreignField: "_id", as: "c" } },
          { $unwind: "$c" },
          { $group: { _id: "$c.sportType", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    res.json({
      totalBookings,
      totalCourts,
      totalUsers,
      revenue: revenueAgg[0]?.total || 0,
      todayBookings,
      pending,
      revenueSeries: series.map((s) => ({ label: s._id, value: s.value })),
      bookingsBySport: bySport.map((s) => ({ sport: s._id, count: s.count })),
    });
  } catch (e) {
    next(e);
  }
};
