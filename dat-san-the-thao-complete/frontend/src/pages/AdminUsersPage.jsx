import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);

  async function loadUsers() {
    const res = await api.get('/users');
    setUsers(res.data?.data?.users || []);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function toggleStatus(u) {
    const nextStatus = u.status === 'active' ? 'locked' : 'active';
    await api.patch(`/users/${u.id}/status`, { status: nextStatus });
    loadUsers();
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Quản lý người dùng</h2>
        <table>
          <thead>
            <tr><th>ID</th><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.full_name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td><span className={`badge ${u.status}`}>{u.status}</span></td>
                <td>
                  <button className="btn" onClick={() => toggleStatus(u)}>
                    {u.status === 'active' ? 'Khóa' : 'Mở khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
