import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, ShoppingCart, LogOut, User } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { selectCartCount } from '../store/bookingSlice';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const cartCount = useSelector(selectCartCount);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-icon"><CalendarDays size={18} /></span>
          <span>Đặt Sân Thể Thao</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Trang chủ</NavLink>
          <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Đặt sân</NavLink>
          <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Lịch sử</NavLink>
          {(user?.role === 'admin' || user?.role === 'owner') && (
            <NavLink to="/admin/courts" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Quản lý sân</NavLink>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/stats" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Thống kê</NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Người dùng</NavLink>
            </>
          )}
        </nav>

        <div className="nav-auth">
          <Link to="/checkout" className="btn">
            <ShoppingCart size={15} />
            <span>Giỏ ({cartCount})</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/profile" className="btn">
                <User size={15} />
                <span>{user?.full_name}</span>
              </Link>
              <button className="btn btn-danger" onClick={handleLogout} title="Đăng xuất">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Đăng nhập</Link>
          )}
        </div>
      </div>
    </header>
  );
}
