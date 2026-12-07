import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [full_name, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register({ full_name, email, phone, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    }
  }

  return (
    <div className="container" style={{ maxWidth: 440 }}>
      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ marginBottom: 12 }}>Đăng ký tài khoản</h2>
        {error && <p style={{ color: 'var(--danger)', marginBottom: 10 }}>{error}</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input className="input" placeholder="Họ và tên" value={full_name} onChange={(e) => setFullName(e.target.value)} required />
          <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input" placeholder="Số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className="input" type="password" placeholder="Mật khẩu (>= 6 ký tự)" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn btn-primary" type="submit">Đăng ký</button>
        </div>
        <div style={{ marginTop: 10, fontSize: 13 }}>
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </div>
      </form>
    </div>
  );
}
