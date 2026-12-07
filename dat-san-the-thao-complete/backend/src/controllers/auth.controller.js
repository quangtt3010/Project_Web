const bcrypt = require("bcryptjs");
const User = require("../models/User");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");

function buildAuthPayload(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
  };
}

async function register(req, res) {
  try {
    const { full_name, email, password, phone, address, role } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Email này đã được sử dụng",
      });
    }

    const safeRole = role === "owner" ? "owner" : "customer";
    //bawmmm
    const password_hash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      full_name: String(full_name).trim(),
      email: normalizedEmail,
      password_hash,
      phone: phone ? String(phone).trim() : null,
      address: address ? String(address).trim() : null,
      role: safeRole,
      status: "active",
    });

    const accessToken = signAccessToken(buildAuthPayload(user));
    const refreshToken = signRefreshToken(buildAuthPayload(user));
    user.refresh_token = refreshToken;
    user.last_login_at = new Date();
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Đăng ký tài khoản thành công",
      data: {
        user: user.toSafeJSON(),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi đăng ký",
      error: error.message,
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }
    //bawmmm
    const isMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản của bạn đã bị khóa",
      });
    }

    const accessToken = signAccessToken(buildAuthPayload(user));
    const refreshToken = signRefreshToken(buildAuthPayload(user));
    user.refresh_token = refreshToken;
    user.last_login_at = new Date();
    await user.save();

    return res.json({
      success: true,
      message: "Đăng nhập thành công",
      data: {
        user: user.toSafeJSON(),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi đăng nhập",
      error: error.message,
    });
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Thiếu Refresh Token",
      });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findByPk(decoded.id);
    if (!user || user.refresh_token !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token không hợp lệ hoặc đã bị thu hồi",
      });
    }

    if (user.status === "locked") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản đã bị khóa",
      });
    }

    const nextAccessToken = signAccessToken(buildAuthPayload(user));
    const nextRefreshToken = signRefreshToken(buildAuthPayload(user));
    user.refresh_token = nextRefreshToken;
    await user.save();

    return res.json({
      success: true,
      message: "Làm mới token thành công",
      data: {
        accessToken: nextAccessToken,
        refreshToken: nextRefreshToken,
      },
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Refresh Token không hợp lệ hoặc đã hết hạn",
    });
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      const user = await User.findOne({
        where: { refresh_token: refreshToken },
      });
      if (user) {
        user.refresh_token = null;
        await user.save();
      }
    } else if (req.user) {
      req.user.refresh_token = null;
      await req.user.save();
    }

    return res.json({
      success: true,
      message: "Đăng xuất thành công",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Lỗi khi đăng xuất",
      error: error.message,
    });
  }
}

async function getMe(req, res) {
  return res.json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
}

async function updateMe(req, res) {
  try {
    const { full_name, phone, address, avatar_url } = req.body;
    if (full_name !== undefined) {
      if (!String(full_name).trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Họ tên không được để trống" });
      }
      req.user.full_name = String(full_name).trim();
    }
    if (phone !== undefined)
      req.user.phone = phone ? String(phone).trim() : null;
    if (address !== undefined)
      req.user.address = address ? String(address).trim() : null;
    if (avatar_url !== undefined)
      req.user.avatar_url = avatar_url ? String(avatar_url).trim() : null;

    await req.user.save();
    return res.json({
      success: true,
      message: "Cập nhật hồ sơ thành công",
      data: { user: req.user.toSafeJSON() },
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Lỗi cập nhật hồ sơ",
        error: error.message,
      });
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới",
        });
    }
    if (String(newPassword).length < 6) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Mật khẩu mới phải có ít nhất 6 ký tự",
        });
    }
    const isMatch = await bcrypt.compare(
      String(currentPassword),
      req.user.password_hash,
    );
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Mật khẩu hiện tại không chính xác" });
    }
    req.user.password_hash = await bcrypt.hash(String(newPassword), 10);
    await req.user.save();
    return res.json({ success: true, message: "Đổi mật khẩu thành công" });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Lỗi đổi mật khẩu",
        error: error.message,
      });
  }
}

async function becomeOwner(req, res) {
  try {
    if (req.user.role === "admin") {
      return res.json({
        success: true,
        message: "Tài khoản Admin đã có toàn quyền quản lý",
        data: { user: req.user.toSafeJSON() },
      });
    }
    req.user.role = "owner";
    await req.user.save();
    return res.json({
      success: true,
      message: "Nâng cấp tài khoản Chủ sân thành công",
      data: { user: req.user.toSafeJSON() },
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Lỗi nâng cấp tài khoản",
        error: error.message,
      });
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMe,
  changePassword,
  becomeOwner,
};
