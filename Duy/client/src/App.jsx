import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./components/AdminLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AdminCourts from "./pages/AdminCourts.jsx";
import BookingHistory from "./pages/BookingHistory.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      {/* Khi ghép với TV1: bọc bằng <ProtectedRoute role="admin"> */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="courts" element={<AdminCourts />} />
        <Route path="history" element={<BookingHistory />} />
      </Route>
      <Route path="*" element={<p style={{ padding: 20 }}>404 - Không tìm thấy trang</p>} />
    </Routes>
  );
}
