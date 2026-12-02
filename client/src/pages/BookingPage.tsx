import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import TimeSlotGrid from '../components/TimeSlotGrid';
import { COURTS, SPORT_FILTERS, SPORT_ICON, getCourtById } from '../constants/courts';
import { getAvailableSlots } from '../services/bookingService';
import {
  addSlot,
  removeSlot,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
  slotKey,
} from '../store/bookingSlice';
import { useAppDispatch, useAppSelector } from '../store/store';
import type { CartItem, Slot } from '../types/booking';
import { formatCurrency, todayString } from '../utils/format';
import './BookingPage.css';

type ViewMode = 'grid' | 'list';

export default function BookingPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const cartItems = useAppSelector(selectCartItems);
  const cartCount = useAppSelector(selectCartCount);
  const cartTotal = useAppSelector(selectCartTotal);

  const initialCourt = getCourtById(searchParams.get('courtId') ?? '') ?? COURTS[0];

  const [courtId, setCourtId] = useState<string>(initialCourt.id);
  const [date, setDate] = useState<string>(todayString());
  const [searchTerm, setSearchTerm] = useState('');
  const [sportFilter, setSportFilter] = useState<string>(SPORT_FILTERS[0]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const activeCourt = getCourtById(courtId) ?? COURTS[0];

  const filteredCourts = COURTS.filter((court) => {
    const matchName = court.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchSport = sportFilter === 'Tất cả' || court.sport === sportFilter;
    return matchName && matchSport;
  });

  useEffect(() => {
    let ignore = false;

    async function loadSlots() {
      setLoading(true);
      setError(null);
      try {
        const data = await getAvailableSlots(courtId, date);
        if (!ignore) setSlots(data);
      } catch (err) {
        if (!ignore) {
          setSlots([]);
          setError(err instanceof Error ? err.message : 'Không tải được lịch trống.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadSlots();
    return () => {
      ignore = true;
    };
  }, [courtId, date, reloadKey]);

  const slotsWithPrice = useMemo(
    () => slots.map((slot) => ({ ...slot, price: activeCourt.pricePerHour })),
    [slots, activeCourt.pricePerHour]
  );

  const selectedStartTimes = cartItems
    .filter((item) => item.courtId === courtId && item.date === date)
    .map((item) => item.startTime);

  function handleToggleSlot(slot: Slot) {
    const item: CartItem = {
      courtId,
      courtName: activeCourt.name,
      date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      price: slot.price,
    };

    if (selectedStartTimes.includes(slot.startTime)) {
      dispatch(removeSlot(slotKey(item)));
    } else {
      dispatch(addSlot(item));
    }
  }

  const sortedCart = [...cartItems].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.courtName.localeCompare(b.courtName) ||
      a.startTime.localeCompare(b.startTime)
  );

  return (
    <div className="page-wrapper">
      <div className="main-container">
        <h1 className="page-title">Danh sách sân</h1>

        <div className="search-filter-bar">
          <div className="search-input-group">
            <span aria-hidden="true">🔍</span>
            <input
              type="text"
              placeholder="Tìm kiếm sân..."
              aria-label="Tìm kiếm sân"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-divider" />

          <select
            className="sport-select"
            aria-label="Lọc theo môn"
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
          >
            {SPORT_FILTERS.map((sport) => (
              <option key={sport} value={sport}>
                {sport === 'Tất cả' ? '🏅 Tất cả môn' : `${SPORT_ICON[sport]} ${sport}`}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-row">
          <span>Tìm thấy {filteredCourts.length} sân</span>
          <div className="view-toggle">
            <button
              type="button"
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Dạng lưới"
              aria-label="Xem dạng lưới"
            >
              ⊞
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="Dạng danh sách"
              aria-label="Xem dạng danh sách"
            >
              ☰
            </button>
          </div>
        </div>

        {filteredCourts.length === 0 ? (
          <p className="empty-state">Không tìm thấy sân phù hợp.</p>
        ) : (
          <div className={viewMode === 'grid' ? 'courts-grid' : 'courts-list'}>
            {filteredCourts.map((court) => {
              const isActive = court.id === courtId;
              return (
                <div
                  key={court.id}
                  className={`court-card ${isActive ? 'selected' : ''}`}
                  onClick={() => setCourtId(court.id)}
                >
                  <div className="court-banner" aria-hidden="true">
                    {SPORT_ICON[court.sport]}
                  </div>

                  <div className="court-body">
                    <div className="court-header">
                      <h3 className="court-name">{court.name}</h3>
                      <span className="sport-badge">
                        {SPORT_ICON[court.sport]} {court.sport}
                      </span>
                    </div>

                    <div className="court-address">📍 {court.address}</div>

                    <div className="court-footer">
                      <div className="court-footer-left">
                        <button
                          type="button"
                          className={`btn-select-court ${isActive ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCourtId(court.id);
                          }}
                        >
                          {isActive ? 'Đang chọn' : 'Chọn sân'}
                        </button>
                        <Link
                          to={`/courts/${court.id}`}
                          className="court-detail-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Chi tiết
                        </Link>
                      </div>

                      <div className="price-box">
                        <span className="price-label">Từ</span>
                        <span className="price-value">
                          {formatCurrency(court.pricePerHour)}/giờ
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <section className="booking-drawer" aria-label="Lịch trống">
          <div className="drawer-header">
            <h2 className="drawer-title">
              Lịch trống: <span>{activeCourt.name}</span>
            </h2>

            <label className="drawer-date">
              Ngày đặt:
              <input
                type="date"
                value={date}
                min={todayString()}
                onChange={(e) => {
                  if (e.target.value) setDate(e.target.value);
                }}
              />
            </label>
          </div>

          {error && (
            <div className="page-message error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
                Thử lại
              </button>
            </div>
          )}

          <TimeSlotGrid
            slots={slotsWithPrice}
            date={date}
            selectedStartTimes={selectedStartTimes}
            loading={loading}
            onToggle={handleToggleSlot}
          />

          {cartCount > 0 && (
            <ul className="cart-list" aria-label="Các khung giờ đã chọn">
              {sortedCart.map((item) => {
                const key = slotKey(item);
                return (
                  <li key={key} className="cart-chip">
                    <span>
                      {item.courtName} · {item.date} · {item.startTime}-{item.endTime}
                    </span>
                    <button
                      type="button"
                      aria-label={`Bỏ chọn ${item.startTime} - ${item.endTime} ngày ${item.date}`}
                      onClick={() => dispatch(removeSlot(key))}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="drawer-footer">
            <div>
              Đã chọn <strong>{cartCount}</strong> khung giờ, tổng thanh toán:{' '}
              <span className="drawer-total">{formatCurrency(cartTotal)}</span>
            </div>

            <button
              type="button"
              className="btn-continue"
              disabled={cartCount === 0}
              onClick={() => navigate('/checkout')}
            >
              Xác nhận đặt sân
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}