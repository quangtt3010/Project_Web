import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { clearCart, makeSlotKey, removeSlot, selectCartTotal } from '../store/bookingSlice';

export default function CheckoutBookingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const items = useSelector((s) => s.booking.items);
  const total = useSelector(selectCartTotal);

  const [customerName, setCustomerName] = useState(user?.full_name || 'Khách đặt sân');
  const [phone, setPhone] = useState(user?.phone || '0901234567');
  const [paymentMethod, setPaymentMethod] = useState('at_court');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleConfirm(e) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError('');
    try {
      for (const item of items) {
        await api.post('/bookings', {
          courtId: item.courtId,
          date: item.date,
          startTime: item.startTime,
          endTime: item.endTime,
          totalPrice: item.price,
          customerName,
          phone,
          paymentMethod,
          note,
        });
      }
      dispatch(clearCart());
      navigate('/history');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể hoàn tất đặt sân');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Xác nhận &amp; Thanh toán đặt sân</h2>
      {error && <div className="card" style={{ borderColor: '#fecaca', background: '#fef2f2', color: '#991b1b', marginBottom: 16 }}>{error}</div>}

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Khung giờ đã chọn ({items.length})</h3>
          {items.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>Giỏ đặt sân đang trống.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Sân</th><th>Ngày</th><th>Giờ</th><th>Giá</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const key = makeSlotKey(item);
                  return (
                    <tr key={key}>
                      <td>{item.courtName}</td>
                      <td>{item.date}</td>
                      <td>{item.startTime} - {item.endTime}</td>
                      <td>{Number(item.price).toLocaleString('vi-VN')} đ</td>
                      <td>
                        <button className="btn btn-danger" onClick={() => dispatch(removeSlot(key))}>Xóa</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <div style={{ marginTop: 14, fontSize: 16 }}>
            Tổng cộng: <strong style={{ color: 'var(--primary-dark)' }}>{total.toLocaleString('vi-VN')} đ</strong>
          </div>
        </div>

        <form className="card" onSubmit={handleConfirm}>
          <h3 style={{ marginBottom: 12 }}>Thông tin người đặt</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Họ tên</label>
              <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Số điện thoại</label>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Hình thức thanh toán</label>
              <select className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="at_court">Thanh toán tại sân</option>
                <option value="deposit">Đặt cọc giữ sân</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Ghi chú</label>
              <textarea className="textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting || items.length === 0}>
              {submitting ? 'Đang xử lý...' : 'Xác nhận đặt sân'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
