import { NavLink, Outlet, useLocation } from "react-router-dom";

const MENU = [
  { to: "/admin/dashboard", icon: "📊", label: "Dashboard", title: "Trang chủ" },
  { to: "/admin/courts", icon: "🏟️", label: "Quản lý sân", title: "Quản lý sân" },
  { to: "/admin/history", icon: "🧾", label: "Lịch sử đặt sân", title: "Lịch sử đặt sân" },
];

// Khung admin: sidebar trái + thanh tiêu đề tím + nội dung (Outlet)
export default function AdminLayout() {
  const { pathname } = useLocation();
  const current = MENU.find((m) => pathname.startsWith(m.to)) || MENU[0];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">🏸 Quản Lý Đặt Sân</div>
        {MENU.map((m) => (
          <NavLink key={m.to} to={m.to}>
            <span>{m.icon}</span> {m.label}
          </NavLink>
        ))}
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <small>Pages / Admin / {current.title}</small>
            <h1>{current.label}</h1>
          </div>
          <div className="chip">👤 Quản trị viên</div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}
