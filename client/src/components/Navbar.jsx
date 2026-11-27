import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="brand">PawHome</Link>
      <nav>
        <NavLink to="/">Find a pet</NavLink>
        {user?.role === 'adopter' && <><NavLink to="/favourites">Favourites</NavLink><NavLink to="/applications">My applications</NavLink></>}
        {user?.role === 'shelter' && <NavLink to="/shelter">Dashboard</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {user ? (
          <button className="link" onClick={() => { logout(); nav('/'); }}>Log out ({user.name})</button>
        ) : (<><NavLink to="/login">Log in</NavLink><NavLink to="/register">Sign up</NavLink></>)}
      </nav>
    </header>
  );
}
