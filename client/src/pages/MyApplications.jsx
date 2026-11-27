import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  useEffect(() => { api('/applications/mine').then(setApps); }, []);
  return (
    <>
      <h1>My applications</h1>
      {apps.length === 0 ? <p>You haven't applied for any pets yet.</p> : (
        <table>
          <thead><tr><th>Pet</th><th>Applied</th><th>Status</th></tr></thead>
          <tbody>{apps.map((a) => (
            <tr key={a._id}>
              <td>{a.pet ? <Link to={`/pets/${a.pet._id}`}>{a.pet.name}</Link> : 'Removed listing'}</td>
              <td>{new Date(a.createdAt).toLocaleDateString()}</td>
              <td><span className={`badge ${a.status}`}>{a.status}</span></td>
            </tr>))}
          </tbody>
        </table>
      )}
    </>
  );
}
