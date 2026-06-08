import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-transparent text-white">
      <Navbar />
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <h1 className="text-6xl font-bold text-[#c9a84c] mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-6">Page Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-md">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link 
          to="/" 
          className="bg-[#c9a84c] text-[#0a0f1e] font-semibold px-6 py-3 rounded-lg hover:bg-[#b8963e] transition"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}
