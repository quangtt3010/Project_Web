import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@datsan.vn');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    }
  }

  return (
    <div className="container" style={{ maxWidth: 440 }}>
      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ marginBottom: 12 }}>Đăng nhập</h2>
        {error && <p style={{ color: 'var(--danger)', marginBottom: 10 }}>{error}</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input" type="password" placeholder="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn btn-primary" type="submit">Đăng nhập</button>
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>
          Tài khoản mẫu: <b>admin@datsan.vn</b> / <b>Admin@123</b> hoặc <b>customer@datsan.vn</b> / <b>Customer@123</b>.
        </div>
        <div style={{ marginTop: 10, fontSize: 13 }}>
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </div>
      </form>
    </div>
  );
}
