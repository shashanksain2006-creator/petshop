import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/admin/users').then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const remove = async (u) => {
    if (!confirm(`Delete ${u.name} and all their pets, applications and favourites?`)) return;
    try { await api(`/admin/users/${u._id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1>Admin: users</h1>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th /></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td>
            <td>{u.role !== 'admin' && <button className="danger" onClick={() => remove(u)}>Delete</button>}</td></tr>))}
        </tbody>
      </table>
    </>
  );
}
