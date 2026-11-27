import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'adopter', shelterName: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try { const u = await register(form); nav(u.role === 'shelter' ? '/shelter' : '/'); }
    catch (err) { setError(err.message); }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h1>Create an account</h1>
      {error && <p className="error">{error}</p>}
      <select value={form.role} onChange={set('role')}>
        <option value="adopter">I want to adopt</option>
        <option value="shelter">I run a shelter</option>
      </select>
      <input placeholder="Your name" required value={form.name} onChange={set('name')} />
      {form.role === 'shelter' && <input placeholder="Shelter name" required value={form.shelterName} onChange={set('shelterName')} />}
      <input type="email" placeholder="Email" required value={form.email} onChange={set('email')} />
      <input type="password" minLength="6" placeholder="Password (6+ characters)" required value={form.password} onChange={set('password')} />
      <button>Sign up</button>
    </form>
  );
}
