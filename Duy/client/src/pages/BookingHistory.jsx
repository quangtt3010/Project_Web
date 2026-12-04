import { useEffect, useState } from "react";
import api from "../api.js";

const STATUS_LABEL = { pending: "Chờ xử lý", confirmed: "Đã xác nhận", completed: "Hoàn thành", cancelled: "Đã hủy" };

// Khi ghép với TV1: bỏ ô nhập userId, lấy user.id từ AuthContext
export default function BookingHistory() {
  const [userId, setUserId] = useState(localStorage.getItem("demoUserId") || "");
  const [data, setData] = useState({ items: [], totalPages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    setError("");
    api
      .get("/bookings/history", { params: { userId, status, page } })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Không tải được lịch sử"));
  }, [userId, status, page]);

  const handleUserId = (e) => {
    setUserId(e.target.value.trim());
    localStorage.setItem("demoUserId", e.target.value.trim());
    setPage(1);
  };

  return (
    <div className="card">
      <h2>Lịch sử đặt sân</h2>

      <div className="filters">
        <input placeholder="User ID (lấy từ lệnh npm run seed)" value={userId} onChange={handleUserId} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Sân</th><th>Ngày</th><th>Giờ</th><th>Tổng tiền</th><th>Trạng thái</th></tr>
          </thead>
          <tbody>
            {data.items.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: "center" }}>Không có dữ liệu</td></tr>
            )}
            {data.items.map((b) => (
              <tr key={b._id}>
                <td>{b.court?.name || "(sân đã bị xóa)"}</td>
                <td>{new Date(b.date).toLocaleDateString("vi-VN")}</td>
                <td>{b.startTime} - {b.endTime}</td>
                <td>{b.totalPrice.toLocaleString("vi-VN")}đ</td>
                <td>{STATUS_LABEL[b.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Trước</button>
        <span>Trang {page}/{data.totalPages}</span>
        <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Sau</button>
      </div>
    </div>
  );
}
