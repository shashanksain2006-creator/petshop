import { useEffect, useState } from 'react';
import { api } from '../api';
import PetCard from '../components/PetCard';

const SPECIES = ['dog', 'cat', 'rabbit', 'bird', 'other'];

export default function Home() {
  const [filters, setFilters] = useState({ species: '', breed: '', minAge: '', maxAge: '' });
  const [data, setData] = useState({ pets: [], pages: 1 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams({ page });
      Object.entries(filters).forEach(([k, v]) => v !== '' && qs.set(k, v));
      api(`/pets?${qs}`).then(setData).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [filters, page]);

  const set = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <h1>Find your new family member</h1>
      <div className="filters">
        <select value={filters.species} onChange={set('species')}>
          <option value="">All species</option>
          {SPECIES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input placeholder="Breed" value={filters.breed} onChange={set('breed')} />
        <input type="number" min="0" placeholder="Min age" value={filters.minAge} onChange={set('minAge')} />
        <input type="number" min="0" placeholder="Max age" value={filters.maxAge} onChange={set('maxAge')} />
      </div>
      {error && <p className="error">{error}</p>}
      {data.pets.length === 0 ? <p>No pets match these filters. Try widening the age range or clearing the breed.</p> : (
        <div className="grid">{data.pets.map((p) => <PetCard key={p._id} pet={p} />)}</div>
      )}
      {data.pages > 1 && (
        <div className="pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
