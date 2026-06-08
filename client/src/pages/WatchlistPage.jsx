import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import Spinner from '../components/Spinner';

function WatchlistCard({ item, removing, onRemove }) {
  const navigate = useNavigate();
  const [nav, setNav] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api.get(`/api/funds/${item.schemeCode}`)
      .then(res => {
         if (isMounted && res.data?.data?.length > 0) {
            setNav(res.data.data[0].nav);
         }
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, [item.schemeCode]);

  const formattedDate = new Date(item.addedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

  return (
    <div 
      className="glass-panel rounded-[16px] p-5 transition-all flex flex-col justify-between h-[160px] cursor-pointer group" 
      onClick={() => navigate(`/fund/${item.schemeCode}`)}
    >
      <div className="flex justify-between items-start">
         <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-[#1a2333] rounded-lg flex items-center justify-center shrink-0 border border-[#2a384e]">
               {Number(item.schemeCode) % 2 === 0 ? (
                 <svg className="w-5 h-5 text-[#dbb660]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
               ) : (
                 <svg className="w-5 h-5 text-[#6eb883]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               )}
            </div>
            <div>
               <h3 className="text-[17px] text-white font-bold leading-tight line-clamp-1 group-hover:text-[#dbb660] transition-colors" title={item.schemeName}>{item.schemeName}</h3>
               <p className="text-[13px] text-gray-400 mt-0.5 font-medium">Scheme Code: {item.schemeCode}</p>
            </div>
         </div>
         <button 
            onClick={(e) => { e.stopPropagation(); onRemove(item.schemeCode); }} 
            disabled={removing[item.schemeCode]} 
            className="text-gray-400 hover:text-red-400 p-1 shrink-0 ml-2 transition-colors disabled:opacity-50"
         >
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
         </button>
      </div>
      <div className="flex justify-between items-end mt-4">
         <div>
            <p className="text-[10px] text-[#dbb660] font-bold uppercase tracking-wider mb-0.5 opacity-90">Date Added</p>
            <p className="text-[15px] text-white font-semibold">{formattedDate}</p>
         </div>
         <div className="text-right">
            <p className="text-[10px] text-[#dbb660] font-bold uppercase tracking-wider mb-0.5 opacity-90">Current NAV</p>
            <p className="text-[20px] text-[#dbb660] font-bold leading-none">{nav ? `₹${nav}` : '...'}</p>
         </div>
      </div>
    </div>
  );
}

export default function WatchlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState({});
  const navigate = useNavigate();

  const fetchWatchlist = async () => {
    try {
      const { data } = await api.get('/api/watchlist');
      setItems(data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWatchlist(); }, []);

  const handleRemove = async (schemeCode) => {
    setRemoving(prev => ({ ...prev, [schemeCode]: true }));
    try {
      await api.delete(`/api/watchlist/${schemeCode}`);
      setItems(prev => prev.filter(i => i.schemeCode !== schemeCode));
    } catch {
      setRemoving(prev => ({ ...prev, [schemeCode]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2 tracking-tight">Your Watchlist</h1>
            <p className="text-gray-400 text-sm">
              {items.length === 0 ? 'Not tracking any funds yet' : `Currently tracking ${items.length} fund${items.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {loading && <div className="mt-12"><Spinner /></div>}

        {!loading && items.length === 0 && (
          <div className="text-center py-24 glass-panel rounded-3xl border-dashed">
            <div className="w-16 h-16 bg-[#1e293b] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="text-gray-300 text-lg font-medium">Your watchlist is empty</p>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">Discover mutual funds and add them to your watchlist to monitor their performance over time.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-8 bg-[#dbb660] text-[#0a0f1e] font-semibold px-6 py-3 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all duration-300"
            >
              Explore Funds
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
             <WatchlistCard 
               key={item.schemeCode} 
               item={item} 
               removing={removing} 
               onRemove={handleRemove} 
             />
          ))}
        </div>
      </div>
    </div>
  );
}
