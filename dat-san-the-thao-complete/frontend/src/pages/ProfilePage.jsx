import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, setUser, becomeOwner } = useAuth();
  const [full_name, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [msg, setMsg] = useState('');

  async function handleSave(e) {
    e.preventDefault();
    const res = await api.put('/auth/me', { full_name, phone, address });
    setUser(res.data.data.user);
    setMsg('Đã cập nhật hồ sơ');
  }

  async function handleUpgrade() {
    await becomeOwner();
    setMsg('Đã nâng cấp lên Chủ sân (owner)');
  }

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="card">
        <h2 style={{ marginBottom: 10 }}>Hồ sơ cá nhân</h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
          Vai trò hiện tại: <b>{user?.role}</b> • Email: <b>{user?.email}</b>
        </p>
        {msg && <p style={{ color: 'var(--primary-dark)', marginBottom: 10 }}>{msg}</p>}
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input className="input" value={full_name} onChange={(e) => setFullName(e.target.value)} placeholder="Họ tên" />
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" />
          <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Địa chỉ" />
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" type="submit">Lưu thay đổi</button>
            {user?.role === 'customer' && (
              <button className="btn" type="button" onClick={handleUpgrade}>Trở thành Chủ sân</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
