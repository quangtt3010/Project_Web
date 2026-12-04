import { useEffect, useState } from "react";
import api from "../api.js";

const RANGES = [["today", "Hôm nay"], ["7d", "7 ngày"], ["30d", "30 ngày"], ["1y", "1 năm"]];
const money = (n) => (n || 0).toLocaleString("vi-VN") + " đ";

export default function Dashboard() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Đổi khoảng thời gian → gọi lại API
  useEffect(() => {
    setError("");
    api.get("/stats/dashboard", { params: { range } })
      .then((res) => setData(res.data))
      .catch(() => setError("Không tải được thống kê (server đã chạy chưa?)"));
  }, [range]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <div className="card">Đang tải...</div>;

  const maxRevenue = Math.max(...data.revenueSeries.map((s) => s.value), 1);
  const maxSport = Math.max(...data.bookingsBySport.map((s) => s.count), 1);
  const step = Math.ceil(data.revenueSeries.length / 8); // chỉ hiện bớt nhãn cho đỡ chật

  const cards = [
    { label: "Tổng đặt sân", value: data.totalBookings, icon: "💳", color: "#7c6cf0" },
    { label: "Tổng sân", value: data.totalCourts, icon: "🏟️", color: "#f59e0b" },
    { label: "Tổng người dùng", value: data.totalUsers, icon: "👤", color: "#10b981" },
    { label: "Doanh thu", value: money(data.revenue), icon: "💰", color: "#f43f5e" },
  ];

  return (
    <>
      <div className="card range-bar">
        <h3>Chọn khoảng thời gian</h3>
        <div className="range-btns">
          {RANGES.map(([v, l]) => (
            <button key={v} className={range === v ? "active" : ""} onClick={() => setRange(v)}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid4">
        {cards.map((c) => (
          <div className="card stat" key={c.label}>
            <div>
              <small>{c.label}</small>
              <strong>{c.value}</strong>
            </div>
            <div className="icon" style={{ background: c.color }}>{c.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid2">
        <div className="card stat">
          <div><small>Đặt sân hôm nay</small><strong>{data.todayBookings}</strong></div>
          <div className="big-icon">📅</div>
        </div>
        <div className="card stat">
          <div><small>Đang chờ xử lý</small><strong>{data.pending}</strong></div>
          <div className="big-icon">⏰</div>
        </div>
      </div>

      <div className="grid-charts">
        <div className="card">
          <h3>Biểu đồ doanh thu theo thời gian</h3>
          {data.revenueSeries.length === 0 ? (
            <p className="center">Chưa có dữ liệu</p>
          ) : (
            <div className="bars">
              {data.revenueSeries.map((s, i) => (
                <div className="bar-col" key={s.label} title={`${s.label}: ${money(s.value)}`}>
                  <div className="bar" style={{ height: `${(s.value / maxRevenue) * 100}%` }} />
                  <span>{i % step === 0 ? s.label : ""}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3>Đặt sân theo loại sân</h3>
          {data.bookingsBySport.length === 0 && <p className="center">Chưa có dữ liệu</p>}
          {data.bookingsBySport.map((s) => (
            <div className="hbar" key={s.sport}>
              <div className="hbar-label"><span>{s.sport}</span><b>{s.count}</b></div>
              <div className="hbar-track"><div style={{ width: `${(s.count / maxSport) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
