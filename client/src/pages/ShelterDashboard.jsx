import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';

const blank = { name: '', species: 'dog', breed: '', age: 1, gender: 'male', vaccinated: false, photoUrl: '', description: '' };

function Bars({ rows, labelKey }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (!rows.length) return <p className="muted">No data yet.</p>;
  return rows.map((r) => (
    <div className="bar" key={r[labelKey]}>
      <span>{r[labelKey]}</span>
      <div><i style={{ width: `${(r.count / max) * 100}%` }} /></div>
      <b>{r.count}</b>
    </div>
  ));
}

export default function ShelterDashboard() {
  const [pets, setPets] = useState([]);
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState({ adoptionsPerMonth: [], petsBySpecies: [], applicationsByStatus: [] });
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [p, a, s] = await Promise.all([api('/pets/mine'), api('/applications/shelter'), api('/stats/shelter')]);
    setPets(p); setApps(a); setStats(s);
  }, []);
  useEffect(() => { load().catch((e) => setError(e.message)); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault(); setError('');
    try {
      const body = { ...form, age: Number(form.age) };
      await api(editing ? `/pets/${editing}` : '/pets', { method: editing ? 'PUT' : 'POST', body });
      setForm(blank); setEditing(null); load();
    } catch (err) { setError(err.message); }
  };
  const edit = (p) => { setEditing(p._id); setForm({ ...blank, ...p }); window.scrollTo(0, 0); };
  const remove = async (id) => { if (confirm('Delete this listing and its applications?')) { await api(`/pets/${id}`, { method: 'DELETE' }); load(); } };
  const decide = async (id, status) => { try { await api(`/applications/${id}/status`, { method: 'PATCH', body: { status } }); load(); } catch (err) { setError(err.message); } };

  return (
    <>
      <h1>Shelter dashboard</h1>
      {error && <p className="error">{error}</p>}

      <section className="stats">
        <div><h3>Adoptions per month</h3><Bars rows={stats.adoptionsPerMonth} labelKey="month" /></div>
        <div><h3>Pets by species</h3><Bars rows={stats.petsBySpecies} labelKey="species" /></div>
        <div><h3>Applications</h3><Bars rows={stats.applicationsByStatus} labelKey="status" /></div>
      </section>

      <h2>{editing ? 'Edit listing' : 'Add a pet'}</h2>
      <form className="petform" onSubmit={save}>
        <input placeholder="Name" required value={form.name} onChange={set('name')} />
        <select value={form.species} onChange={set('species')}>{['dog', 'cat', 'rabbit', 'bird', 'other'].map((s) => <option key={s}>{s}</option>)}</select>
        <input placeholder="Breed" value={form.breed} onChange={set('breed')} />
        <input type="number" min="0" step="0.5" placeholder="Age (years)" required value={form.age} onChange={set('age')} />
        <select value={form.gender} onChange={set('gender')}><option>male</option><option>female</option></select>
        <input placeholder="Photo URL" value={form.photoUrl} onChange={set('photoUrl')} />
        <label><input type="checkbox" checked={form.vaccinated} onChange={set('vaccinated')} /> Vaccinated</label>
        <textarea placeholder="Description" value={form.description} onChange={set('description')} />
        <div className="row">
          <button>{editing ? 'Save changes' : 'Add pet'}</button>
          {editing && <button type="button" className="ghost" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}
        </div>
      </form>

      <h2>Your pets</h2>
      {pets.length === 0 ? <p>No listings yet. Add your first pet above.</p> : (
        <table>
          <thead><tr><th>Name</th><th>Species</th><th>Age</th><th>Vaccinated</th><th>Status</th><th /></tr></thead>
          <tbody>{pets.map((p) => (
            <tr key={p._id}><td>{p.name}</td><td>{p.species}</td><td>{p.age}</td><td>{p.vaccinated ? 'Yes' : 'No'}</td><td>{p.status}</td>
              <td className="row"><button className="ghost" onClick={() => edit(p)}>Edit</button><button className="danger" onClick={() => remove(p._id)}>Delete</button></td></tr>))}
          </tbody>
        </table>
      )}

      <h2>Applications</h2>
      {apps.length === 0 ? <p>No applications yet.</p> : (
        <table>
          <thead><tr><th>Pet</th><th>Applicant</th><th>Message</th><th>Status</th><th /></tr></thead>
          <tbody>{apps.map((a) => (
            <tr key={a._id}>
              <td>{a.pet?.name}</td>
              <td>{a.adopter?.name}<br /><span className="muted">{a.adopter?.email}</span></td>
              <td>{a.message}</td>
              <td><span className={`badge ${a.status}`}>{a.status}</span></td>
              <td className="row">{a.status === 'pending' && <><button onClick={() => decide(a._id, 'approved')}>Approve</button><button className="danger" onClick={() => decide(a._id, 'rejected')}>Reject</button></>}</td>
            </tr>))}
          </tbody>
        </table>
      )}
    </>
  );
}
