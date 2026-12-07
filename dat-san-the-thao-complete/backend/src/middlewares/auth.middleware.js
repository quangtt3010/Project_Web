const User = require('../models/User');
const { verifyAccessToken } = require('../utils/jwt');

async function authenticateJWT(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập (thiếu Access Token)',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access Token không hợp lệ',
      });
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không còn tồn tại',
      });
    }

    if (user.status === 'locked') {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    const isExpired = error.name === 'TokenExpiredError';
    return res.status(401).json({
      success: false,
      message: isExpired ? 'Phiên đăng nhập đã hết hạn' : 'Token xác thực không hợp lệ',
      code: isExpired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
    });
  }
}

async function optionalJWT(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next();
  }
  try {
    const token = authHeader.slice(7).trim();
    const decoded = verifyAccessToken(token);
    const user = await User.findByPk(decoded.id);
    if (user && user.status === 'active') {
      req.user = user;
    }
  } catch {
    // ignore invalid optional token
  }
  return next();
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Chưa xác thực người dùng',
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập chức năng này',
      });
    }
    return next();
  };
}

module.exports = { authenticateJWT, optionalJWT, authorizeRoles };
