import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import PetDetail from './pages/PetDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Favourites from './pages/Favourites';
import MyApplications from './pages/MyApplications';
import ShelterDashboard from './pages/ShelterDashboard';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pets/:id" element={<PetDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/favourites" element={<ProtectedRoute roles={['adopter']}><Favourites /></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute roles={['adopter']}><MyApplications /></ProtectedRoute>} />
          <Route path="/shelter" element={<ProtectedRoute roles={['shelter']}><ShelterDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
