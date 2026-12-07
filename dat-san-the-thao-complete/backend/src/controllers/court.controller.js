const { Op } = require('sequelize');
const { Court, Booking } = require('../models');

async function getCourts(req, res) {
  try {
    const {
      search = '',
      sportType = '',
      status = '',
      sort = 'newest',
      page,
      limit,
    } = req.query;

    const where = {};

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.like]: q } },
        { location: { [Op.like]: q } },
        { sportType: { [Op.like]: q } },
      ];
    }
    if (sportType && String(sportType).trim() && sportType !== 'Tất cả') {
      where.sportType = String(sportType).trim();
    }
    if (status && ['active', 'maintenance'].includes(status)) {
      where.status = status;
    }

    let order = [['created_at', 'DESC'], ['id', 'ASC']];
    if (sort === 'price_asc') order = [['pricePerHour', 'ASC'], ['id', 'ASC']];
    else if (sort === 'price_desc') order = [['pricePerHour', 'DESC'], ['id', 'ASC']];
    else if (sort === 'name_asc') order = [['name', 'ASC']];

    if (page !== undefined || limit !== undefined) {
      const pageNum = Math.max(Number(page) || 1, 1);
      const limitNum = Math.min(Math.max(Number(limit) || 6, 1), 100);
      const { count, rows } = await Court.findAndCountAll({
        where,
        order,
        limit: limitNum,
        offset: (pageNum - 1) * limitNum,
      });
      return res.json({
        items: rows,
        total: count,
        page: pageNum,
        totalPages: Math.max(Math.ceil(count / limitNum), 1),
      });
    }

    const courts = await Court.findAll({ where, order });
    return res.json(courts);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi tải danh sách sân', error: error.message });
  }
}

async function getCourtById(req, res) {
  try {
    const court = await Court.findByPk(req.params.id);
    if (!court) return res.status(404).json({ message: 'Không tìm thấy sân' });
    return res.json(court);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi tải thông tin sân', error: error.message });
  }
}

async function createCourt(req, res) {
  try {
    const { name, sportType, location, description, pricePerHour, status, image_url } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Tên sân không được để trống' });
    }
    if (!location || !String(location).trim()) {
      return res.status(400).json({ message: 'Địa chỉ sân không được để trống' });
    }

    const price = Number(pricePerHour);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: 'Giá mỗi giờ phải lớn hơn 0' });
    }

    const code = `COURT-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`;
    const court = await Court.create({
      owner_id: req.user ? req.user.id : null,
      code,
      name: String(name).trim(),
      sportType: sportType ? String(sportType).trim() : 'Cầu Lông',
      location: String(location).trim(),
      description: description ? String(description).trim() : null,
      pricePerHour: Math.round(price),
      status: status === 'maintenance' ? 'maintenance' : 'active',
      approval_status: 'approved',
      image_url: image_url || null,
    });

    return res.status(201).json(court);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi tạo sân mới', error: error.message });
  }
}

async function updateCourt(req, res) {
  try {
    const court = await Court.findByPk(req.params.id);
    if (!court) return res.status(404).json({ message: 'Không tìm thấy sân' });

    const { name, sportType, location, description, pricePerHour, status, image_url } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ message: 'Tên sân không được để trống' });
      court.name = String(name).trim();
    }
    if (sportType !== undefined) court.sportType = String(sportType).trim();
    if (location !== undefined) {
      if (!String(location).trim()) return res.status(400).json({ message: 'Địa chỉ không được để trống' });
      court.location = String(location).trim();
    }
    if (description !== undefined) court.description = description ? String(description).trim() : null;
    if (pricePerHour !== undefined) {
      const p = Number(pricePerHour);
      if (!Number.isFinite(p) || p <= 0) return res.status(400).json({ message: 'Giá mỗi giờ phải lớn hơn 0' });
      court.pricePerHour = Math.round(p);
    }
    if (status !== undefined && ['active', 'maintenance'].includes(status)) {
      court.status = status;
    }
    if (image_url !== undefined) court.image_url = image_url || null;

    await court.save();
    return res.json(court);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi cập nhật sân', error: error.message });
  }
}

async function deleteCourt(req, res) {
  try {
    const court = await Court.findByPk(req.params.id);
    if (!court) return res.status(404).json({ message: 'Không tìm thấy sân' });

    const today = new Date().toLocaleDateString('en-CA');
    const activeFutureBookings = await Booking.count({
      where: {
        court_id: court.id,
        date: { [Op.gte]: today },
        status: { [Op.in]: ['Pending', 'Confirmed'] },
      },
    });

    if (activeFutureBookings > 0) {
      return res.status(409).json({ message: 'Sân đang có lịch đặt sắp tới, không thể xóa' });
    }

    await court.destroy();
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi xóa sân', error: error.message });
  }
}

module.exports = {
  getCourts,
  getCourtById,
  createCourt,
  updateCourt,
  deleteCourt,
};
