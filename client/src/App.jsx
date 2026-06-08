import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SearchPage from './pages/SearchPage';
import WatchlistPage from './pages/WatchlistPage';
import FundDetailPage from './pages/FundDetailPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const [networkError, setNetworkError] = useState(false);

  useEffect(() => {
    const handleNetworkError = () => setNetworkError(true);
    window.addEventListener('networkError', handleNetworkError);
    return () => window.removeEventListener('networkError', handleNetworkError);
  }, []);

  return (
    <AuthProvider>
      {networkError && (
        <div className="bg-red-500 text-white text-center py-2 font-medium z-50 relative">
          Cannot connect to server. Please check your connection or server status.
        </div>
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
          <Route path="/watchlist" element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />
          <Route path="/fund/:schemeCode" element={<ProtectedRoute><FundDetailPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
