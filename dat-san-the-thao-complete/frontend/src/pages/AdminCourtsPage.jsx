import { useEffect, useState } from 'react';
import api from '../services/api';

const EMPTY_FORM = {
  name: '',
  sportType: 'Cầu Lông',
  location: '',
  pricePerHour: 100000,
  status: 'active',
  description: '',
};

export default function AdminCourtsPage() {
  const [courts, setCourts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  async function loadCourts() {
    const res = await api.get('/courts');
    setCourts(res.data || []);
  }

  useEffect(() => {
    loadCourts();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/courts/${editingId}`, form);
        setMessage('Đã cập nhật sân');
      } else {
        await api.post('/courts', form);
        setMessage('Đã thêm sân mới');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadCourts();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Lỗi lưu sân');
    }
  }

  async function handleDelete(court) {
    if (!window.confirm(`Xóa sân "${court.name}"?`)) return;
    try {
      await api.delete(`/courts/${court.id}`);
      setMessage('Đã xóa sân');
      loadCourts();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không thể xóa sân');
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: 16 }}>Quản lý sân thể thao</h2>
      {message && <div className="card" style={{ marginBottom: 14, color: 'var(--primary-dark)' }}>{message}</div>}

      <div className="grid-2">
        <form className="card" onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: 12 }}>{editingId ? 'Sửa thông tin sân' : 'Thêm sân mới'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input className="input" placeholder="Tên sân" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <select className="select" value={form.sportType} onChange={(e) => setForm({ ...form, sportType: e.target.value })}>
              <option value="Cầu Lông">Cầu Lông</option>
              <option value="Pickleball">Pickleball</option>
              <option value="Bóng Đá">Bóng Đá</option>
              <option value="Tennis">Tennis</option>
            </select>
            <input className="input" placeholder="Địa chỉ sân" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            <input className="input" type="number" min="10000" step="10000" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: Number(e.target.value) })} required />
            <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Hoạt động</option>
              <option value="maintenance">Bảo trì</option>
            </select>
            <textarea className="textarea" rows={2} placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" type="submit">{editingId ? 'Lưu cập nhật' : 'Thêm sân'}</button>
              {editingId && (
                <button className="btn" type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
                  Hủy sửa
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Danh sách sân ({courts.length})</h3>
          <table>
            <thead>
              <tr><th>Tên sân</th><th>Môn</th><th>Giá/giờ</th><th>Trạng thái</th><th></th></tr>
            </thead>
            <tbody>
              {courts.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.sportType}</td>
                  <td>{Number(c.pricePerHour).toLocaleString('vi-VN')} đ</td>
                  <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn" onClick={() => { setEditingId(c.id); setForm({ name: c.name, sportType: c.sportType, location: c.location, pricePerHour: c.pricePerHour, status: c.status, description: c.description || '' }); }}>Sửa</button>
                    <button className="btn btn-danger" onClick={() => handleDelete(c)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
