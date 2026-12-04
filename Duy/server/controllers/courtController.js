import Court from "../models/Court.js";
import Booking from "../models/Booking.js";

// GET /api/courts
export const getCourts = async (req, res, next) => {
  try {
    const courts = await Court.find().sort({ createdAt: -1 });
    res.json(courts);
  } catch (e) {
    next(e);
  }
};

// GET /api/courts/:id
export const getCourtById = async (req, res, next) => {
  try {
    const court = await Court.findById(req.params.id);
    if (!court) return res.status(404).json({ message: "Không tìm thấy sân" });
    res.json(court);
  } catch (e) {
    next(e);
  }
};

// POST /api/courts
export const createCourt = async (req, res, next) => {
  try {
    const court = await Court.create(req.body);
    res.status(201).json(court); // 201 Created
  } catch (e) {
    next(e);
  }
};

// PUT /api/courts/:id
export const updateCourt = async (req, res, next) => {
  try {
    const court = await Court.findByIdAndUpdate(req.params.id, req.body, {
      new: true,          // trả về bản đã cập nhật
      runValidators: true // vẫn kiểm tra schema khi update
    });
    if (!court) return res.status(404).json({ message: "Không tìm thấy sân" });
    res.json(court);
  } catch (e) {
    next(e);
  }
};

// DELETE /api/courts/:id
export const deleteCourt = async (req, res, next) => {
  try {
    // Không cho xóa sân đang có lịch đặt sắp tới (ràng buộc quan hệ)
    const hasBooking = await Booking.exists({
      court: req.params.id,
      date: { $gte: new Date() },
      status: { $in: ["pending", "confirmed"] },
    });
    if (hasBooking) {
      return res.status(409).json({ message: "Sân đang có lịch đặt, không thể xóa" });
    }

    const court = await Court.findByIdAndDelete(req.params.id);
    if (!court) return res.status(404).json({ message: "Không tìm thấy sân" });
    res.status(204).send(); // 204 No Content
  } catch (e) {
    next(e);
  }
};
