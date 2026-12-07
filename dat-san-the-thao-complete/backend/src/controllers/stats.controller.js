const { Booking, Court, User } = require('../models');

function getRangeStartDate(range) {
  const now = new Date();
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (range === 'today') return d.toLocaleDateString('en-CA');
  if (range === '7d') {
    d.setDate(d.getDate() - 6);
    return d.toLocaleDateString('en-CA');
  }
  if (range === '1y') {
    d.setFullYear(d.getFullYear() - 1);
    return d.toLocaleDateString('en-CA');
  }
  d.setDate(d.getDate() - 29);
  return d.toLocaleDateString('en-CA');
}

async function getDashboardStats(req, res) {
  try {
    const range = req.query.range || '30d';
    const startStr = getRangeStartDate(range);
    const todayStr = new Date().toLocaleDateString('en-CA');

    const [allBookings, totalCourts, totalUsers] = await Promise.all([
      Booking.findAll({ include: [{ model: Court, as: 'court', attributes: ['id', 'name', 'sportType'] }] }),
      Court.count(),
      User.count(),
    ]);

    const rangedBookings = allBookings.filter((b) => b.date >= startStr);
    const validBookings = rangedBookings.filter((b) => b.status !== 'Cancelled');
    const revenueBookings = rangedBookings.filter((b) => b.status === 'Confirmed' || b.status === 'Completed');

    const revenue = revenueBookings.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
    const todayBookings = allBookings.filter((b) => b.date === todayStr && b.status !== 'Cancelled').length;
    const pending = allBookings.filter((b) => b.status === 'Pending').length;

    const mapByDate = new Map();
    for (const b of revenueBookings) {
      const prev = mapByDate.get(b.date) || 0;
      mapByDate.set(b.date, prev + Number(b.totalPrice || 0));
    }
    const revenueSeries = Array.from(mapByDate.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([dateStr, value]) => {
        const parts = dateStr.split('-');
        const label = parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateStr;
        return { label, value };
      });

    const mapBySport = new Map();
    for (const b of validBookings) {
      const sport = b.court?.sportType || 'Khác';
      mapBySport.set(sport, (mapBySport.get(sport) || 0) + 1);
    }
    const bookingsBySport = Array.from(mapBySport.entries())
      .map(([sport, count]) => ({ sport, count }))
      .sort((a, b) => b.count - a.count);

    return res.json({
      totalBookings: validBookings.length,
      totalCourts,
      totalUsers,
      revenue,
      todayBookings,
      pending,
      revenueSeries,
      bookingsBySport,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi lấy thống kê', error: error.message });
  }
}

module.exports = { getDashboardStats };
