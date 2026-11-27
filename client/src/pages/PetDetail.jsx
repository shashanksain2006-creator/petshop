import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function PetDetail() {
  const { id } = useParams();
  const { user, favIds, toggleFav } = useAuth();
  const [pet, setPet] = useState(null);
  const [message, setMessage] = useState('');
  const [note, setNote] = useState({ type: '', text: '' });

  useEffect(() => { api(`/pets/${id}`).then(setPet).catch((e) => setNote({ type: 'error', text: e.message })); }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    try {
      await api('/applications', { method: 'POST', body: { petId: id, message } });
      setNote({ type: 'ok', text: 'Application sent. Track it under My applications.' });
    } catch (err) { setNote({ type: 'error', text: err.message }); }
  };

  if (!pet) return <p className={note.type}>{note.text || 'Loading…'}</p>;
  return (
    <div className="detail">
      <img src={pet.photoUrl || 'https://placehold.co/600x400?text=No+photo'} alt={pet.name} />
      <div>
        <h1>{pet.name}</h1>
        <p className="muted">{pet.breed} · {pet.species} · {pet.gender} · {pet.age} yr{pet.age === 1 ? '' : 's'}</p>
        <p>{pet.vaccinated ? 'Vaccinated' : 'Not vaccinated'} · {pet.status}</p>
        <p>{pet.description}</p>
        <p className="muted">Listed by {pet.shelter?.shelterName || pet.shelter?.name}</p>

        {note.text && <p className={note.type}>{note.text}</p>}
        {!user && <p><Link to="/login">Log in</Link> as an adopter to apply.</p>}
        {user?.role === 'adopter' && pet.status === 'available' && (
          <form onSubmit={apply}>
            <textarea rows="4" placeholder="Tell the shelter about your home and experience with pets" value={message} onChange={(e) => setMessage(e.target.value)} />
            <div className="row">
              <button type="submit">Apply to adopt</button>
              <button type="button" className="ghost" onClick={() => toggleFav(pet._id)}>{favIds.has(pet._id) ? 'Remove favourite' : 'Save to favourites'}</button>
            </div>
          </form>
        )}
        {pet.status === 'adopted' && <p className="ok">This pet has found a home.</p>}
      </div>
    </div>
  );
}
