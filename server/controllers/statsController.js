import mongoose from 'mongoose';
import Booking from '../models/Booking.js';

function applyDateRange(filter, from, to) {
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  }
}

export const getBookingHistory = async (req, res, next) => {
  try {
    const { customerId, status, from, to, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).json({ message: 'customerId không hợp lệ.' });
      }
      filter.customerId = customerId;
    }
    if (status) filter.status = status;
    applyDateRange(filter, from, to);

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort({ date: -1, startTime: -1 }).skip(skip).limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    res.status(200).json({
      data: bookings,
      pagination: { total, page: pageNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
};

export const getRevenueStats = async (req, res, next) => {
  try {
    const { from, to, groupBy = 'court' } = req.query;

    const match = { status: 'Confirmed' };
    applyDateRange(match, from, to);

    const groupKey =
      groupBy === 'day' ? '$date'
      : groupBy === 'month' ? { $substr: ['$date', 0, 7] }
      : '$courtId';

    const stats = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: groupKey,
          totalRevenue: { $sum: '$totalPrice' },
          totalBookings: { $sum: 1 },
        },
      },
      { $sort: groupBy === 'court' ? { totalRevenue: -1 } : { _id: 1 } },
    ]);

    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

export const getSummaryStats = async (req, res, next) => {
  try {
    const { from, to } = req.query;

    const match = { status: { $ne: 'Cancelled' } };
    applyDateRange(match, from, to);

    const [byCourt, byPayment] = await Promise.all([
      Booking.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$courtId',
            collected: { $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, '$totalPrice', 0] } },
            expected: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, '$totalPrice', 0] } },
            confirmedCount: { $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, 1, 0] } },
            totalCount: { $sum: 1 },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { ...match, status: 'Confirmed' } },
        {
          $group: {
            _id: { $ifNull: ['$paymentMethod', 'at_court'] },
            revenue: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totals = byCourt.reduce(
      (acc, row) => ({
        collected: acc.collected + row.collected,
        expected: acc.expected + row.expected,
        totalBookings: acc.totalBookings + row.totalCount,
        confirmedBookings: acc.confirmedBookings + row.confirmedCount,
      }),
      { collected: 0, expected: 0, totalBookings: 0, confirmedBookings: 0 }
    );

    res.status(200).json({ ...totals, byCourt, byPayment });
  } catch (error) {
    next(error);
  }
};