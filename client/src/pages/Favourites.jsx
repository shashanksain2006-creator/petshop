import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PetCard from '../components/PetCard';

export default function Favourites() {
  const { favIds } = useAuth();
  const [pets, setPets] = useState([]);
  useEffect(() => { api('/favourites').then(setPets); }, [favIds]);
  return (
    <>
      <h1>Your favourites</h1>
      {pets.length === 0 ? <p>No favourites yet. Save a pet from the search page.</p> : <div className="grid">{pets.map((p) => <PetCard key={p._id} pet={p} />)}</div>}
    </>
  );
}
