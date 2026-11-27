import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FALLBACK = 'https://placehold.co/600x400?text=No+photo';

export default function PetCard({ pet }) {
  const { user, favIds, toggleFav } = useAuth();
  const faved = favIds.has(pet._id);
  return (
    <article className="card">
      <Link to={`/pets/${pet._id}`}>
        <img src={pet.photoUrl || FALLBACK} alt={pet.name} onError={(e) => (e.target.src = FALLBACK)} />
      </Link>
      <div className="card-body">
        <h3>{pet.name}</h3>
        <p className="muted">{pet.breed} · {pet.species} · {pet.age} yr{pet.age === 1 ? '' : 's'}</p>
        <p>{pet.vaccinated ? 'Vaccinated' : 'Not vaccinated'}</p>
        {user?.role === 'adopter' && (
          <button className="ghost" onClick={() => toggleFav(pet._id)}>{faved ? 'Remove favourite' : 'Save to favourites'}</button>
        )}
      </div>
    </article>
  );
}
