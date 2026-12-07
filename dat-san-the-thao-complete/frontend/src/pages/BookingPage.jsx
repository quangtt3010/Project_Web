import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { makeSlotKey, selectCartCount, selectCartTotal, toggleSlot } from '../store/bookingSlice';

function todayStr() {
  return new Date().toLocaleDateString('en-CA');
}

const PAGE_SIZE = 4;

export default function BookingPage() {
  const dispatch = useDispatch();
  const cartItems = useSelector((s) => s.booking.items);
  const cartCount = useSelector(selectCartCount);
  const cartTotal = useSelector(selectCartTotal);
  const [searchParams] = useSearchParams();

  const [courts, setCourts] = useState([]);
  const [selectedCourtId, setSelectedCourtId] = useState('');
  const [date, setDate] = useState(todayStr());
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [sportFilter, setSportFilter] = useState(searchParams.get('sport') || 'Tất cả');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [page, setPage] = useState(1);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    api.get('/courts').then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data.items || [];
      setCourts(list);
      const paramId = searchParams.get('courtId');
      if (paramId && list.some((c) => String(c.id) === String(paramId))) {
        setSelectedCourtId(Number(paramId));
      } else if (list.length > 0) {
        setSelectedCourtId(list[0].id);
      }
    });
  }, [searchParams]);

  const filteredCourts = useMemo(() => {
    const filtered = courts.filter((c) => {
      const okSport = sportFilter === 'Tất cả' || c.sportType === sportFilter;
      const okStatus = statusFilter === 'all' || c.status === statusFilter;
      const q = search.trim().toLowerCase();
      const okSearch = !q || `${c.name} ${c.location} ${c.sportType}`.toLowerCase().includes(q);
      return okSport && okStatus && okSearch;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => Number(a.pricePerHour) - Number(b.pricePerHour));
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => Number(b.pricePerHour) - Number(a.pricePerHour));
    }
    return filtered;
  }, [courts, sportFilter, statusFilter, search, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, sportFilter, statusFilter, sortBy]);

  const totalPages = Math.max(Math.ceil(filteredCourts.length / PAGE_SIZE), 1);
  const pagedCourts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredCourts.slice(start, start + PAGE_SIZE);
  }, [filteredCourts, page]);

  const activeCourt = useMemo(
    () => courts.find((c) => c.id === Number(selectedCourtId)) || pagedCourts[0] || filteredCourts[0] || null,
    [courts, selectedCourtId, pagedCourts, filteredCourts]
  );

  useEffect(() => {
    if (!activeCourt || !date) return;
    setLoadingSlots(true);
    api
      .get('/bookings/available', { params: { courtId: activeCourt.id, date } })
      .then((res) => setSlots(res.data || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [activeCourt, date]);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <h2>Đặt sân theo khung giờ</h2>
        <Link to="/checkout" className="btn btn-primary">
          Giỏ đặt sân: {cartCount} slot ({cartTotal.toLocaleString('vi-VN')} đ) → Thanh toán
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="filters-row" style={{ marginBottom: 0 }}>
          <input
            className="input"
            style={{ maxWidth: 260 }}
            placeholder="Tìm sân hoặc địa chỉ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" style={{ maxWidth: 165 }} value={sportFilter} onChange={(e) => setSportFilter(e.target.value)}>
            <option value="Tất cả">Tất cả môn</option>
            <option value="Cầu Lông">Cầu Lông</option>
            <option value="Pickleball">Pickleball</option>
            <option value="Bóng Đá">Bóng Đá</option>
          </select>
          <select className="select" style={{ maxWidth: 165 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Mọi trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="maintenance">Bảo trì</option>
          </select>
          <select className="select" style={{ maxWidth: 175 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Sắp xếp mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
          <input className="input" style={{ maxWidth: 175 }} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Danh sách sân ({filteredCourts.length})</h3>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>Trang {page}/{totalPages}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pagedCourts.map((c) => {
              const isSelected = activeCourt && c.id === activeCourt.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCourtId(c.id)}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                    background: isSelected ? '#f0fdf4' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{c.name}</strong>
                    <span className={`badge ${c.status}`}>{c.status === 'active' ? 'Hoạt động' : 'Bảo trì'}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                    {c.sportType} • {c.location} • <b>{Number(c.pricePerHour).toLocaleString('vi-VN')} đ/giờ</b>
                  </div>
                </div>
              );
            })}
            {pagedCourts.length === 0 && <p style={{ color: 'var(--muted)' }}>Không tìm thấy sân phù hợp bộ lọc.</p>}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
              <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
                ← Trang trước
              </button>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                Hiển thị {pagedCourts.length} / {filteredCourts.length} sân
              </span>
              <button className="btn btn-outline" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(p + 1, totalPages))}>
                Trang sau →
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 6 }}>
            {activeCourt ? `Khung giờ — ${activeCourt.name}` : 'Chọn sân để xem khung giờ'}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
            Ngày: <b>{date}</b> • Nhấn khung giờ trống để thêm/bỏ khỏi giỏ đặt sân.
          </p>

          {loadingSlots ? (
            <p>Đang tải khung giờ...</p>
          ) : !activeCourt ? (
            <p style={{ color: 'var(--muted)' }}>Chưa có sân được chọn.</p>
          ) : (
            <div className="slots-grid">
              {slots.map((slot) => {
                const candidate = {
                  courtId: activeCourt.id,
                  courtName: activeCourt.name,
                  sportType: activeCourt.sportType,
                  date,
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                  price: slot.price,
                };
                const key = makeSlotKey(candidate);
                const selected = cartItems.some((i) => makeSlotKey(i) === key);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!slot.available}
                    className={`slot-btn ${selected ? 'selected' : ''} ${!slot.available ? 'booked' : ''}`}
                    onClick={() => dispatch(toggleSlot(candidate))}
                  >
                    <div>{slot.startTime} - {slot.endTime}</div>
                    <div style={{ fontSize: 11, fontWeight: 500 }}>
                      {!slot.available ? (slot.status === 'maintenance' ? 'Bảo trì' : 'Đã đặt') : selected ? 'Đã chọn' : `${Number(slot.price / 1000)}k`}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
