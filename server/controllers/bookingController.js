import mongoose from 'mongoose';
import Booking from '../models/Booking.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_REGEX = /^(0|\+84)\d{9,10}$/;
const PAYMENT_METHODS = ['at_court', 'deposit'];
const CANCEL_LIMIT_MS = 2 * 60 * 60 * 1000;

const todayString = () => new Date().toLocaleDateString('en-CA'); 

function sanitizeAddons(addons) {
  if (addons === undefined) return [];
  if (!Array.isArray(addons)) return null;

  const cleaned = [];
  for (const item of addons) {
    const name = typeof item?.name === 'string' ? item.name.trim() : '';
    const quantity = Number(item?.quantity);
    const price = Number(item?.price);

    if (!name || !Number.isInteger(quantity) || quantity < 1) return null;
    if (!Number.isFinite(price) || price < 0) return null;

    cleaned.push({ name, quantity, price });
  }
  return cleaned;
}

export const createBooking = async (req, res, next) => {
  try {
    const {
      customerId,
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
      addons,
    } = req.body;

    if (!customerId || !courtId || !date || !startTime || !endTime || totalPrice === undefined) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin đặt sân.' });
    }

    if (!mongoose.isValidObjectId(customerId) || !mongoose.isValidObjectId(courtId)) {
      return res.status(400).json({ message: 'ID người dùng hoặc ID sân không hợp lệ.' });
    }

    if (!DATE_REGEX.test(date) || !TIME_REGEX.test(startTime) || !TIME_REGEX.test(endTime)) {
      return res.status(400).json({ message: 'Ngày phải dạng YYYY-MM-DD và giờ phải dạng HH:mm.' });
    }

    if (date < todayString()) {
      return res.status(400).json({ message: 'Không thể đặt sân cho ngày đã qua.' });
    }

    if (startTime >= endTime) {
      return res.status(400).json({ message: 'Giờ kết thúc phải lớn hơn giờ bắt đầu.' });
    }

    const price = Number(totalPrice);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: 'Tổng tiền không hợp lệ.' });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ message: 'Hình thức thanh toán không hợp lệ.' });
    }

    if (phone !== undefined && phone !== '' && !PHONE_REGEX.test(String(phone).trim())) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' });
    }

    if (playerCount !== undefined && (!Number.isInteger(Number(playerCount)) || Number(playerCount) < 1 || Number(playerCount) > 50)) {
      return res.status(400).json({ message: 'Số người chơi phải từ 1 đến 50.' });
    }

    const cleanAddons = sanitizeAddons(addons);
    if (cleanAddons === null) {
      return res.status(400).json({ message: 'Danh sách dụng cụ thuê không hợp lệ.' });
    }

    const conflictBooking = await Booking.findOne({
      courtId,
      date,
      status: { $ne: 'Cancelled' },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (conflictBooking) {
      return res.status(409).json({
        message: `Khung giờ bị trùng với đơn đã đặt (${conflictBooking.startTime} - ${conflictBooking.endTime}).`,
      });
    }

    const newBooking = await Booking.create({
      customerId,
      courtId,
      date,
      startTime,
      endTime,
      totalPrice: price,
      customerName,
      phone: phone ? String(phone).trim() : undefined,
      playerCount: playerCount !== undefined ? Number(playerCount) : undefined,
      note,
      paymentMethod,
      addons: cleanAddons,
      status: paymentMethod === 'deposit' ? 'Pending' : 'Confirmed',
    });

    res.status(201).json({ message: 'Đặt sân thành công!', data: newBooking });
  } catch (error) {
    next(error);
  }
};

export const getAvailableSlots = async (req, res, next) => {
  try {
    const { courtId, date } = req.query;

    if (!courtId || !date) {
      return res.status(400).json({ message: 'Thiếu tham số courtId hoặc date.' });
    }

    const bookedList = await Booking.find({
      courtId,
      date,
      status: { $ne: 'Cancelled' },
    });

    const slots = [];
    const defaultPrice = 150000;

    for (let hour = 7; hour < 22; hour++) {
      const startTime = `${String(hour).padStart(2, '0')}:00`;
      const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
      const isBooked = bookedList.some((b) => b.startTime < endTime && b.endTime > startTime);
      slots.push({ startTime, endTime, price: defaultPrice, isBooked });
    }

    res.status(200).json(slots);
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const found = await Booking.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân.' });
    res.status(200).json(found);
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const found = await Booking.findById(req.params.id);
    if (!found) return res.status(404).json({ message: 'Không tìm thấy đơn đặt sân.' });

    if (found.status === 'Cancelled') {
      return res.status(400).json({ message: 'Đơn này đã được hủy trước đó.' });
    }

    const startAt = new Date(`${found.date}T${found.startTime}:00`);
    if (startAt.getTime() - Date.now() < CANCEL_LIMIT_MS) {
      return res.status(400).json({
        message: 'Chỉ được hủy trước giờ chơi ít nhất 2 giờ. Vui lòng liên hệ sân.',
      });
    }

    found.status = 'Cancelled';
    await found.save();

    res.status(200).json({ message: 'Đã hủy đơn.', data: found });
  } catch (error) {
    next(error);
  }
};