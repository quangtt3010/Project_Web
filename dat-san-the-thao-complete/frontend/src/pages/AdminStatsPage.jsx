import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminStatsPage() {
  const [range, setRange] = useState('30d');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats/dashboard', { params: { range } }).then((res) => setStats(res.data)).catch(() => {});
  }, [range]);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Thống kê hệ thống</h2>
        <select className="select" style={{ maxWidth: 160 }} value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="today">Hôm nay</option>
          <option value="7d">7 ngày</option>
          <option value="30d">30 ngày</option>
          <option value="1y">1 năm</option>
        </select>
      </div>

      {!stats ? (
        <div className="card">Đang tải thống kê...</div>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 18 }}>
            <div className="card"><small style={{ color: 'var(--muted)' }}>Tổng đặt sân</small><h3>{stats.totalBookings}</h3></div>
            <div className="card"><small style={{ color: 'var(--muted)' }}>Tổng sân</small><h3>{stats.totalCourts}</h3></div>
            <div className="card"><small style={{ color: 'var(--muted)' }}>Tổng người dùng</small><h3>{stats.totalUsers}</h3></div>
            <div className="card"><small style={{ color: 'var(--muted)' }}>Doanh thu</small><h3>{Number(stats.revenue).toLocaleString('vi-VN')} đ</h3></div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Doanh thu theo ngày</h3>
              {stats.revenueSeries?.length ? (
                <table>
                  <thead><tr><th>Ngày</th><th>Doanh thu</th></tr></thead>
                  <tbody>
                    {stats.revenueSeries.map((r) => (
                      <tr key={r.label}><td>{r.label}</td><td>{Number(r.value).toLocaleString('vi-VN')} đ</td></tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ color: 'var(--muted)' }}>Chưa có doanh thu trong khoảng thời gian này.</p>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Lượt đặt theo loại sân</h3>
              {stats.bookingsBySport?.length ? (
                <table>
                  <thead><tr><th>Môn thể thao</th><th>Số lượt</th></tr></thead>
                  <tbody>
                    {stats.bookingsBySport.map((s) => (
                      <tr key={s.sport}><td>{s.sport}</td><td>{s.count}</td></tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ color: 'var(--muted)' }}>Chưa có dữ liệu.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
