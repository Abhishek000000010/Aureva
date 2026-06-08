import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import Spinner from '../components/Spinner';

// Debounce helper
function useDebounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState({}); // schemeCode → 'adding' | 'done' | 'error'
  const navigate = useNavigate();

  const search = async (q) => {
    if (!q || q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/api/funds/search?q=${encodeURIComponent(q)}`);
      setResults(data.slice(0, 30)); // cap to 30 results
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Initial load so the page isn't empty
  useEffect(() => {
    search('Bluechip'); // Load some premium funds initially
  }, []);

  const debouncedSearch = useCallback(
    (() => {
      let timer;
      return (q) => {
        clearTimeout(timer);
        timer = setTimeout(() => search(q), 400);
      };
    })(),
    []
  );

  const handleChange = (e) => {
    setQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleAdd = async (scheme) => {
    setAdded((prev) => ({ ...prev, [scheme.schemeCode]: 'adding' }));
    try {
      await api.post('/api/watchlist', {
        schemeCode: String(scheme.schemeCode),
        schemeName: scheme.schemeName,
      });
      setAdded((prev) => ({ ...prev, [scheme.schemeCode]: 'done' }));
    } catch (err) {
      const msg = err.response?.data?.error || 'error';
      setAdded((prev) => ({ ...prev, [scheme.schemeCode]: msg.includes('already') ? 'exists' : 'error' }));
    }
  };

  const buttonLabel = (code) => {
    const state = added[code];
    if (state === 'adding') return 'Adding...';
    if (state === 'done') return '✓ Added';
    if (state === 'exists') return 'Already in watchlist';
    if (state === 'error') return 'Failed';
    return 'Watchlist';
  };

  const buttonClass = (code) => {
    const state = added[code];
    const base = 'text-xs px-3 py-1.5 rounded-lg font-medium transition min-w-[110px] ';
    if (state === 'done') return base + 'bg-green-800/40 text-green-400 cursor-default';
    if (state === 'exists') return base + 'bg-gray-700 text-gray-400 cursor-default';
    if (state === 'error') return base + 'bg-red-800/40 text-red-400';
    if (state === 'adding') return base + 'bg-[#c9a84c]/20 text-[#c9a84c] cursor-wait';
    return base + 'bg-[#c9a84c]/10 text-[#c9a84c] hover:bg-[#c9a84c]/20 border border-[#c9a84c]/30';
  };

  return (
    <div className="min-h-screen bg-transparent text-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-16 flex flex-col items-center">
        {/* Hero Section */}
        <div className="text-center w-full max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white">Search Mutual Funds</h1>
          <p className="text-gray-400 text-base md:text-lg">
            Access institutional-grade data and performance analytics for Indian mutual funds. Private banking tools, now at your fingertips.
          </p>
        </div>

        {/* Search Bar */}
        <div className="w-full max-w-3xl relative mb-8 group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-gray-400 group-focus-within:text-[#c9a84c] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={query}
            onChange={handleChange}
            placeholder="Enter by fundname..."
            className="glass-input w-full rounded-full py-4 pl-14 pr-32 text-white placeholder-gray-500 focus:outline-none transition-all text-lg"
          />
          <div className="absolute inset-y-2 right-2 flex items-center">
             <button 
                onClick={() => debouncedSearch(query)}
                className="bg-[#c9a84c] text-[#0a0f1e] font-semibold px-6 py-2 rounded-full hover:bg-[#d4b55b] transition-colors"
             >
               Search
             </button>
          </div>
        </div>

        {/* Trending Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-16 w-full max-w-3xl">
          <span className="text-sm text-gray-500 font-medium mr-2">Trending:</span>
          {['HDFC', 'SBI', 'Nippon', 'Index Fund', 'Small Cap'].map(tag => (
            <button 
              key={tag}
              onClick={() => { setQuery(tag); debouncedSearch(tag); }}
              className="px-4 py-1.5 rounded-full glass-panel text-xs font-medium text-gray-300 hover:text-white transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {loading && <div className="mt-4"><Spinner /></div>}
        {error && <p className="text-red-400 text-sm mt-4 bg-red-900/20 p-4 rounded-xl border border-red-900/50">{error}</p>}

        {/* Results Section */}
        {results.length > 0 && (
          <div className="w-full">
            <div className="flex items-center justify-between mb-6 border-b border-[#1e293b] pb-4">
               <h2 className="text-2xl font-bold text-white">
                 {query.trim().length >= 2 ? 'Search Results' : 'Top Recommendations'}
               </h2>
               <p className="text-sm text-gray-400">
                 {query.trim().length >= 2 ? `Showing ${results.length} matching funds` : 'Based on your portfolio risk profile'}
               </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((scheme) => (
                <div
                  key={scheme.schemeCode}
                  className="flex flex-col glass-panel rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div
                    className="flex-1 cursor-pointer mb-6"
                    onClick={() => navigate(`/fund/${scheme.schemeCode}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center justify-center text-[#c9a84c] shadow-sm">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                      </div>
                      <span className="bg-white/5 text-gray-300 text-xs px-3 py-1.5 rounded-lg font-mono border border-white/10 backdrop-blur-sm shadow-sm">
                        {scheme.schemeCode}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-100 group-hover:text-[#c9a84c] transition-colors leading-snug line-clamp-2">
                      {scheme.schemeName}
                    </h3>
                  </div>
                  
                  <div className="pt-4 mt-auto">
                    <button
                      onClick={() => handleAdd(scheme)}
                      disabled={['adding', 'done', 'exists'].includes(added[scheme.schemeCode])}
                      className={`w-full py-3 rounded-xl font-medium text-sm transition-all duration-300 flex justify-center items-center gap-2 ${
                        added[scheme.schemeCode] === 'done' ? 'bg-green-500/10 text-green-400 border border-green-500/20 cursor-default' :
                        added[scheme.schemeCode] === 'exists' ? 'bg-white/5 text-gray-400 border border-white/10 cursor-default' :
                        added[scheme.schemeCode] === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        added[scheme.schemeCode] === 'adding' ? 'bg-[#c9a84c]/20 text-[#c9a84c] border border-[#c9a84c]/30 cursor-wait' :
                        'bg-gradient-to-r from-[#c9a84c] to-[#d4b55b] text-[#0a0f1e] hover:shadow-[0_0_15px_rgba(201,168,76,0.4)] hover:scale-[1.02]'
                      }`}
                    >
                      {added[scheme.schemeCode] !== 'done' && added[scheme.schemeCode] !== 'exists' && added[scheme.schemeCode] !== 'adding' && (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      )}
                      {buttonLabel(scheme.schemeCode)}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && query.length >= 2 && results.length === 0 && (
          <p className="text-gray-600 text-sm mt-6 text-center">No results found for "{query}"</p>
        )}
      </div>
    </div>
  );
}
