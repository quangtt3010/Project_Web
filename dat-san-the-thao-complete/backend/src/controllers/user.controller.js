const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function listUsers(req, res) {
  try {
    const { search = '', role = '', status = '', page = 1, limit = 10 } = req.query;
    const where = {};

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { full_name: { [Op.like]: q } },
        { email: { [Op.like]: q } },
        { phone: { [Op.like]: q } },
      ];
    }
    if (role && ['customer', 'owner', 'admin'].includes(role)) where.role = role;
    if (status && ['active', 'locked'].includes(status)) where.status = status;

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash', 'refresh_token'] },
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
    });

    return res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.max(Math.ceil(count / limitNum), 1),
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi lấy danh sách người dùng', error: error.message });
  }
}

async function getUserById(req, res) {
  try {
    const targetId = Number(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({ success: false, message: 'Không có quyền xem thông tin người dùng này' });
    }
    const user = await User.findByPk(targetId, {
      attributes: { exclude: ['password_hash', 'refresh_token'] },
    });
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    return res.json({ success: true, data: { user } });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi lấy chi tiết người dùng', error: error.message });
  }
}

async function createUser(req, res) {
  try {
    const { full_name, email, password, phone, address, role = 'customer', status = 'active' } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Thiếu họ tên, email hoặc mật khẩu' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ where: { email: normalizedEmail } });
    if (exists) return res.status(409).json({ success: false, message: 'Email đã tồn tại' });

    const password_hash = await bcrypt.hash(String(password), 10);
    const created = await User.create({
      full_name: String(full_name).trim(),
      email: normalizedEmail,
      password_hash,
      phone: phone ? String(phone).trim() : null,
      address: address ? String(address).trim() : null,
      role: ['customer', 'owner', 'admin'].includes(role) ? role : 'customer',
      status: ['active', 'locked'].includes(status) ? status : 'active',
    });

    return res.status(201).json({
      success: true,
      message: 'Tạo người dùng thành công',
      data: { user: created.toSafeJSON() },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi tạo người dùng', error: error.message });
  }
}

async function updateUser(req, res) {
  try {
    const targetId = Number(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({ success: false, message: 'Không có quyền cập nhật người dùng này' });
    }
    const user = await User.findByPk(targetId);
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    const { full_name, phone, address, avatar_url, role, status } = req.body;
    if (full_name !== undefined) user.full_name = String(full_name).trim();
    if (phone !== undefined) user.phone = phone ? String(phone).trim() : null;
    if (address !== undefined) user.address = address ? String(address).trim() : null;
    if (avatar_url !== undefined) user.avatar_url = avatar_url ? String(avatar_url).trim() : null;

    if (req.user.role === 'admin') {
      if (role && ['customer', 'owner', 'admin'].includes(role)) user.role = role;
      if (status && ['active', 'locked'].includes(status)) user.status = status;
    }

    await user.save();
    return res.json({
      success: true,
      message: 'Cập nhật người dùng thành công',
      data: { user: user.toSafeJSON() },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật người dùng', error: error.message });
  }
}

async function updateUserStatus(req, res) {
  try {
    const targetId = Number(req.params.id);
    if (req.user.id === targetId) {
      return res.status(400).json({ success: false, message: 'Không thể tự khóa tài khoản của chính mình' });
    }
    const user = await User.findByPk(targetId);
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    const nextStatus = req.body.status || (user.status === 'active' ? 'locked' : 'active');
    if (!['active', 'locked'].includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' });
    }
    user.status = nextStatus;
    await user.save();

    return res.json({
      success: true,
      message: nextStatus === 'locked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
      data: { user: user.toSafeJSON() },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật trạng thái', error: error.message });
  }
}

async function deleteUser(req, res) {
  try {
    const targetId = Number(req.params.id);
    if (req.user.id === targetId) {
      return res.status(400).json({ success: false, message: 'Không thể tự xóa tài khoản của chính mình' });
    }
    const user = await User.findByPk(targetId);
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    await user.destroy();
    return res.json({ success: true, message: 'Đã xóa người dùng thành công' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Lỗi xóa người dùng', error: error.message });
  }
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
};
