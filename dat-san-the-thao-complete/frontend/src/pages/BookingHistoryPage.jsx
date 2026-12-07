import { useEffect, useState } from 'react';
import api from '../services/api';

export default function BookingHistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  async function loadHistory(targetPage = page) {
    setLoading(true);
    try {
      const res = await api.get('/bookings/history', {
        params: { status: statusFilter, page: targetPage, limit: 8 },
      });
      const data = res.data || {};
      const rows = Array.isArray(data) ? data : data.items || [];
      setBookings(rows);
      setTotal(data.total ?? rows.length);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setBookings([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
    loadHistory(1);
  }, [statusFilter]);

  useEffect(() => {
    loadHistory(page);
  }, [page]);

  async function handleCancel(id) {
    if (!window.confirm('Bạn có chắc muốn hủy đơn đặt sân này?')) return;
    await api.patch(`/bookings/${id}/cancel`);
    loadHistory(page);
  }

  const displayed = bookings.filter((b) => {
    const q = keyword.trim().toLowerCase();
    if (!q) return true;
    return `${b.booking_code} ${b.court?.name || ''} ${b.date}`.toLowerCase().includes(q);
  });

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>Lịch sử đặt sân</h2>
            <small style={{ color: 'var(--muted)' }}>Tổng cộng {total} lượt đặt sân</small>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ maxWidth: 230 }}
              placeholder="Tìm mã đơn, tên sân, ngày..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <select className="select" style={{ maxWidth: 190 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="Pending">Chờ xác nhận</option>
              <option value="Confirmed">Đã xác nhận</option>
              <option value="Completed">Hoàn thành</option>
              <option value="Cancelled">Đã hủy</option>
            </select>
          </div>
        </div>

        <table>
          <thead>
            <tr><th>Mã đơn</th><th>Sân</th><th>Ngày</th><th>Khung giờ</th><th>Thành tiền</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7">Đang tải...</td></tr>}
            {!loading && displayed.length === 0 && <tr><td colSpan="7">Chưa có lịch đặt sân nào.</td></tr>}
            {displayed.map((b) => (
              <tr key={b.id}>
                <td><b>{b.booking_code}</b></td>
                <td>{b.court?.name || `Sân #${b.court_id}`}</td>
                <td>{b.date}</td>
                <td>{b.startTime} - {b.endTime}</td>
                <td>{Number(b.totalPrice).toLocaleString('vi-VN')} đ</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                <td>
                  {b.status !== 'Cancelled' && (
                    <button className="btn btn-danger" onClick={() => handleCancel(b.id)}>Hủy</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
            <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
              ← Trang trước
            </button>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              Trang {page} / {totalPages}
            </span>
            <button className="btn btn-outline" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(p + 1, totalPages))}>
              Trang sau →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
