import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar } from 'lucide-react';
import api from '../services/api';

export default function HomePage() {
  const navigate = useNavigate();
  const [courts, setCourts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [sport, setSport] = useState('Tất cả');

  useEffect(() => {
    api.get('/courts').then((res) => setCourts(res.data || [])).catch(() => {});
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (sport !== 'Tất cả') params.set('sport', sport);
    navigate(`/booking?${params.toString()}`);
  }

  return (
    <div className="container">
      <section className="hero">
        <h1>Đặt Sân Thể Thao Nhanh Chóng &amp; Trực Quan</h1>
        <p>
          Hệ thống thống nhất quản lý người dùng (JWT), danh sách sân, chọn khung giờ trống theo thời gian thực,
          giỏ đặt sân và thống kê doanh thu.
        </p>
        <form className="filters-row" onSubmit={handleSearch} style={{ maxWidth: 680, marginBottom: 0 }}>
          <input
            className="input"
            placeholder="Tìm theo tên sân hoặc khu vực (Hà Đông, Cầu Giấy, TP.HCM...)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <select className="select" style={{ maxWidth: 180 }} value={sport} onChange={(e) => setSport(e.target.value)}>
            <option value="Tất cả">Tất cả môn</option>
            <option value="Cầu Lông">Cầu Lông</option>
            <option value="Pickleball">Pickleball</option>
            <option value="Bóng Đá">Bóng Đá</option>
          </select>
          <button className="btn btn-primary" type="submit">
            <Search size={16} /> Tìm sân
          </button>
        </form>
      </section>

      <h2 style={{ marginBottom: 14 }}>Sân nổi bật</h2>
      <div className="grid-3">
        {courts.slice(0, 6).map((c) => (
          <div className="card" key={c.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong>{c.name}</strong>
              <span className={`badge ${c.status}`}>{c.status === 'active' ? 'Hoạt động' : 'Bảo trì'}</span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 8 }}>Môn: {c.sportType}</p>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12 }}>
              <MapPin size={14} style={{ verticalAlign: 'middle' }} /> {c.location}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'var(--primary-dark)' }}>
                {Number(c.pricePerHour).toLocaleString('vi-VN')} đ/giờ
              </strong>
              <Link className="btn btn-primary" to={`/booking?courtId=${c.id}`}>
                <Calendar size={14} /> Chọn giờ
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
