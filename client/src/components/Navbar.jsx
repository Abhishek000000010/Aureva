import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { email, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b-0 border-x-0 border-t-0 border-white/10 rounded-b-xl mx-4 mt-2">
      <div className="flex items-center gap-8">
        <span className="text-[#c9a84c] font-bold text-lg">Aureva</span>
        <Link to="/" className="text-gray-400 hover:text-white text-sm transition">Search</Link>
        <Link to="/watchlist" className="text-gray-400 hover:text-white text-sm transition">Watchlist</Link>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-500 text-sm">{email}</span>
        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-400 transition">Logout</button>
      </div>
    </nav>
  );
}
