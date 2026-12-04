import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCourtById } from '../constants/courts';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { ApiError } from '../services/api';
import { createBooking } from '../services/bookingService';
import { clearCart, removeSlot, selectCartItems } from '../store/bookingSlice';
import { useAppDispatch, useAppSelector } from '../store/store';
import type { AddonLine, BookingRange, CreateBookingPayload, PaymentMethod } from '../types/booking';
import { groupSlotsIntoRanges } from '../utils/booking';
import { formatCurrency, formatVietnameseDate } from '../utils/format';
import './CheckoutBookingPage.css';

interface AddonItem {
  id: string;
  name: string;
  price: number;
}

const ADDON_ITEMS: AddonItem[] = [
  { id: 'nuoc_suoi', name: 'Nước suối', price: 10000 },
  { id: 'ao_bib', name: 'Áo bib (bộ 10 chiếc)', price: 40000 },
  { id: 'trong_tai', name: 'Trọng tài', price: 150000 },
];

const PHONE_REGEX = /^(0|\+84)\d{9,10}$/;
const MAX_PLAYERS = 14;
const DEPOSIT_RATE = 0.3;

function describeFailure(range: BookingRange, error: unknown): string {
  const label = `${range.courtName}, ${formatVietnameseDate(range.date)}, ${range.startTime} - ${range.endTime}`;
  if (error instanceof ApiError && error.status === 409) {
    return `${label}: khung giờ vừa có người đặt, vui lòng chọn lại.`;
  }
  const reason = error instanceof Error ? error.message : 'Lỗi không xác định.';
  return `${label}: ${reason}`;
}

export default function CheckoutBookingPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useCurrentUser();
  const cartItems = useAppSelector(selectCartItems);

  const ranges = useMemo(() => groupSlotsIntoRanges(cartItems), [cartItems]);

  const [fullName, setFullName] = useState(user.name);
  const [phone, setPhone] = useState('');
  const [playerCount, setPlayerCount] = useState(10);
  const [note, setNote] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('at_court');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [createdCount, setCreatedCount] = useState(0);
  // Dụng cụ chỉ tính một lần cho cả đơn (gắn vào lượt đặt đầu tiên tạo thành công)
  const [addonsApplied, setAddonsApplied] = useState(false);

  const addonLines: AddonLine[] = ADDON_ITEMS.filter((item) => (quantities[item.id] ?? 0) > 0).map(
    (item) => ({ name: item.name, quantity: quantities[item.id] ?? 0, price: item.price })
  );
  const addonsTotal = addonLines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const addonsCharged = addonsApplied ? 0 : addonsTotal;

  const courtTotal = ranges.reduce((sum, range) => sum + range.price, 0);
  const grandTotal = courtTotal + addonsCharged;
  const depositAmount = Math.round(courtTotal * DEPOSIT_RATE);

  function updateQuantity(id: string, delta: number) {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  }

  function validate(): string | null {
    if (!fullName.trim()) return 'Vui lòng nhập họ và tên.';
    if (!PHONE_REGEX.test(phone.trim())) {
      return 'Số điện thoại không hợp lệ (ví dụ 0912345678).';
    }
    if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > MAX_PLAYERS) {
      return `Số người chơi phải từ 1 đến ${MAX_PLAYERS}.`;
    }
    return null;
  }

  async function handleConfirm() {
    const problem = validate();
    if (problem) {
      setErrors([problem]);
      return;
    }

    setErrors([]);
    setSubmitting(true);

    const failures: string[] = [];
    let created = 0;
    let addonsPending = !addonsApplied && addonLines.length > 0;

    for (const range of ranges) {
      const sendAddons = addonsPending;
      const payload: CreateBookingPayload = {
        customerId: user.id,
        courtId: range.courtId,
        date: range.date,
        startTime: range.startTime,
        endTime: range.endTime,
        totalPrice: range.price + (sendAddons ? addonsTotal : 0),
        customerName: fullName.trim(),
        phone: phone.trim(),
        playerCount,
        note: note.trim() || undefined,
        paymentMethod,
        addons: sendAddons ? addonLines : undefined,
      };

      try {
        await createBooking(payload);
        // Chỉ bỏ khỏi giỏ những lượt đã tạo thành công, lượt lỗi vẫn còn để chọn lại
        range.keys.forEach((key) => dispatch(removeSlot(key)));
        created += 1;
        if (sendAddons) {
          addonsPending = false;
          setAddonsApplied(true);
        }
      } catch (error) {
        failures.push(describeFailure(range, error));
      }
    }

    setSubmitting(false);
    setErrors(failures);
    setCreatedCount((prev) => prev + created);
  }

  // Đã đặt xong toàn bộ
  if (createdCount > 0 && ranges.length === 0) {
    return (
      <div className="checkout-wrapper">
        <div className="checkout-state">
          <h1 className="checkout-main-title">Đặt sân thành công</h1>
          <p className="checkout-subtitle">
            Đã tạo {createdCount} lượt đặt sân.{' '}
            {paymentMethod === 'deposit'
              ? 'Sân sẽ gọi cho bạn để hướng dẫn chuyển khoản cọc, lượt đặt đang ở trạng thái chờ xác nhận.'
              : 'Bạn thanh toán tại sân khi đến chơi.'}
          </p>
          <div className="checkout-actions">
            <button type="button" className="btn-submit-order" onClick={() => navigate('/history')}>
              Xem lịch sử đặt sân
            </button>
            <button type="button" className="btn-back" onClick={() => navigate('/booking')}>
              Đặt thêm
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Giỏ trống (ví dụ vừa tải lại trang)
  if (ranges.length === 0) {
    return (
      <div className="checkout-wrapper">
        <div className="checkout-state">
          <h1 className="checkout-main-title">Chưa có khung giờ nào</h1>
          <p className="checkout-subtitle">Bạn cần chọn sân và khung giờ trước khi thanh toán.</p>
          <Link to="/booking" className="btn-submit-order checkout-link-btn">
            Chọn sân
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-wrapper">
      <div className="checkout-container">
        <div>
          <h1 className="checkout-main-title">THÔNG TIN VÀ DỤNG CỤ</h1>
          <p className="checkout-subtitle">
            Sân dùng thông tin này để xác nhận với bạn và chuẩn bị đồ thuê.
          </p>

          {errors.length > 0 && (
            <div className="checkout-message error" role="alert">
              {errors.map((message) => (
                <div key={message}>{message}</div>
              ))}
            </div>
          )}

          <div className="form-row-2">
            <div>
              <label className="checkout-label" htmlFor="fullName">
                Họ và tên
              </label>
              <input
                id="fullName"
                type="text"
                className="checkout-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div>
              <label className="checkout-label" htmlFor="phone">
                Số điện thoại
              </label>
              <input
                id="phone"
                type="tel"
                className="checkout-input"
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="checkout-field">
            <label className="checkout-label" htmlFor="playerCount">
              Số người chơi <span>(tối đa {MAX_PLAYERS})</span>
            </label>
            <input
              id="playerCount"
              type="number"
              min={1}
              max={MAX_PLAYERS}
              className="checkout-input checkout-input-half"
              value={playerCount}
              onChange={(e) => setPlayerCount(Number(e.target.value))}
            />
          </div>

          <div className="checkout-field">
            <label className="checkout-label" htmlFor="note">
              Ghi chú cho sân <span>(không bắt buộc)</span>
            </label>
            <textarea
              id="note"
              className="checkout-textarea"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <h2 className="checkout-section-title">THUÊ DỤNG CỤ VÀ ĐỒ UỐNG</h2>
          <div className="addon-list">
            {ADDON_ITEMS.map((item) => {
              const qty = quantities[item.id] ?? 0;
              return (
                <div key={item.id} className="addon-row">
                  <div>
                    <div className="addon-name">{item.name}</div>
                    <div className="addon-price">{formatCurrency(item.price)}</div>
                  </div>

                  <div className="stepper-group">
                    <button
                      type="button"
                      className="stepper-btn"
                      aria-label={`Giảm ${item.name}`}
                      disabled={qty === 0 || addonsApplied}
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      −
                    </button>
                    <span className="stepper-count">{qty}</span>
                    <button
                      type="button"
                      className="stepper-btn"
                      aria-label={`Tăng ${item.name}`}
                      disabled={addonsApplied}
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <h2 className="checkout-section-title">HÌNH THỨC THANH TOÁN</h2>
          <div className="payment-grid">
            <label className={`payment-card ${paymentMethod === 'at_court' ? 'active' : ''}`}>
              <input
                type="radio"
                name="paymentMethod"
                className="payment-radio"
                checked={paymentMethod === 'at_court'}
                onChange={() => setPaymentMethod('at_court')}
              />
              <div>
                <div className="payment-title">Thanh toán tại sân</div>
                <div className="payment-desc">Trả tiền mặt hoặc chuyển khoản khi đến chơi.</div>
              </div>
            </label>

            <label className={`payment-card ${paymentMethod === 'deposit' ? 'active' : ''}`}>
              <input
                type="radio"
                name="paymentMethod"
                className="payment-radio"
                checked={paymentMethod === 'deposit'}
                onChange={() => setPaymentMethod('deposit')}
              />
              <div>
                <div className="payment-title">Chuyển khoản cọc</div>
                <div className="payment-desc">
                  Cọc 30% tiền sân để giữ chỗ; sân gọi điện hướng dẫn chuyển khoản. Lượt đặt ở
                  trạng thái chờ xác nhận.
                </div>
              </div>
            </label>
          </div>

          <div className="checkout-actions">
            <button type="button" className="btn-back" onClick={() => navigate('/booking')}>
              Quay lại
            </button>
            <button
              type="button"
              className="btn-submit-order"
              disabled={submitting}
              onClick={() => void handleConfirm()}
            >
              {submitting ? 'Đang xử lý...' : 'Xác nhận đơn đặt sân'}
            </button>
          </div>
        </div>

        <aside className="summary-card" aria-label="Tóm tắt lượt đặt">
          <h2 className="summary-title">LƯỢT ĐẶT CỦA BẠN</h2>

          {ranges.map((range) => {
            const court = getCourtById(range.courtId);
            return (
              <div key={range.keys.join(',')} className="summary-group">
                {court && <span className="sport-pill">{court.sport}</span>}
                <div className="summary-info-line">{range.courtName}</div>
                <div className="summary-info-line">{formatVietnameseDate(range.date)}</div>
                <div className="summary-info-line">
                  {range.startTime} - {range.endTime}
                </div>
                <div className="summary-row">
                  <span>Tiền sân</span>
                  <span className="summary-row-value">{formatCurrency(range.price)}</span>
                </div>
                <button
                  type="button"
                  className="btn-remove-group"
                  onClick={() => range.keys.forEach((key) => dispatch(removeSlot(key)))}
                >
                  Bỏ lượt này
                </button>
              </div>
            );
          })}

          {ranges.length > 1 && (
            <p className="summary-note">
              Các khung giờ không liền nhau sẽ được tạo thành {ranges.length} lượt đặt riêng.
            </p>
          )}

          {addonLines.length > 0 && <hr className="summary-divider" />}

          {addonLines.map((line) => (
            <div key={line.name} className="summary-row">
              <span>
                {line.name} × {line.quantity}
              </span>
              <span className="summary-row-value">
                {addonsApplied ? 'Đã tính' : formatCurrency(line.price * line.quantity)}
              </span>
            </div>
          ))}

          <hr className="summary-divider" />

          <div className="summary-total-row">
            <span className="summary-total-label">Tổng cộng</span>
            <span className="summary-total-price">{formatCurrency(grandTotal)}</span>
          </div>

          {paymentMethod === 'deposit' && (
            <div className="deposit-note">
              <span>Cần chuyển cọc trước (30% tiền sân):</span>
              <strong>{formatCurrency(depositAmount)}</strong>
            </div>
          )}

          <button type="button" className="btn-clear-cart" onClick={() => dispatch(clearCart())}>
            Xóa toàn bộ giỏ
          </button>
        </aside>
      </div>
    </div>
  );
}