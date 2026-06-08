import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { parseNavData, filterByRange, formatDateForChart } from '../utils/navUtils';
import Spinner from '../components/Spinner';

const RANGES = ['1Y', '3Y', '5Y', 'All'];

export default function FundDetailPage() {
  const { schemeCode } = useParams();
  const navigate = useNavigate();
  const [fundData, setFundData] = useState(null);
  const [allNav, setAllNav] = useState([]);
  const [range, setRange] = useState('5Y');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFund = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/api/funds/${schemeCode}`);
        if (!data?.data || data.data.length === 0) {
          setError('No NAV data available for this scheme.');
          return;
        }
        setFundData(data.meta);
        setAllNav(parseNavData(data.data));
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Fund not found.');
        } else {
          setError('Failed to load fund data. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFund();
  }, [schemeCode]);

  const chartData = filterByRange(allNav, range).map((e) => ({
    date: formatDateForChart(e.date),
    nav: e.nav,
  }));

  // Reduce label density for large datasets
  const tickInterval = Math.max(1, Math.floor(chartData.length / 12));

  const latestNav = allNav.length > 0 ? allNav[allNav.length - 1] : null;
  const oldestInRange = chartData.length > 0 ? chartData[0].nav : null;
  const growthPct = latestNav && oldestInRange
    ? (((latestNav.nav - oldestInRange) / oldestInRange) * 100).toFixed(2)
    : null;

  return (
    <div className="min-h-screen bg-transparent text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10">

        <button
          onClick={() => navigate(-1)}
          className="text-gray-500 hover:text-white text-sm mb-6 transition flex items-center gap-1"
        >
          ← Back
        </button>

        {loading && <Spinner />}

        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-red-400">
            {error}
          </div>
        )}

        {!loading && !error && fundData && (
          <>
            {/* Fund Header */}
            <div className="mb-8">
              <h1 className="text-xl font-bold text-white leading-snug">{fundData.scheme_name}</h1>
              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2">
                {fundData.fund_house && (
                  <span className="text-gray-500 text-sm">{fundData.fund_house}</span>
                )}
                {fundData.scheme_category && (
                  <span className="text-[#c9a84c] text-xs bg-[#c9a84c]/10 px-2 py-0.5 rounded-full">
                    {fundData.scheme_category}
                  </span>
                )}
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              <div className="glass-panel rounded-xl p-4">
                <p className="text-gray-500 text-xs mb-1">Latest NAV</p>
                <p className="text-white font-semibold text-lg">
                  ₹{latestNav?.nav?.toFixed(4)}
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  as of {latestNav ? formatDateForChart(latestNav.date) : '—'}
                </p>
              </div>
              {growthPct !== null && (
                <div className="glass-panel rounded-xl p-4">
                  <p className="text-gray-500 text-xs mb-1">Return ({range})</p>
                  <p className={`font-semibold text-lg ${parseFloat(growthPct) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {parseFloat(growthPct) >= 0 ? '+' : ''}{growthPct}%
                  </p>
                </div>
              )}
              <div className="glass-panel rounded-xl p-4">
                <p className="text-gray-500 text-xs mb-1">Data Points</p>
                <p className="text-white font-semibold text-lg">{chartData.length}</p>
                <p className="text-gray-600 text-xs mt-1">in selected range</p>
              </div>
            </div>

            {/* Range Toggles */}
            <div className="flex gap-2 mb-4">
              {RANGES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                    range === r
                      ? 'bg-[#c9a84c] text-[#0a0f1e]'
                      : 'glass-panel text-gray-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Chart */}
            {chartData.length === 0 ? (
              <div className="glass-panel rounded-xl p-10 text-center text-gray-400">
                No data available for this range.
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-4 sm:p-6">
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      tickLine={false}
                      interval={tickInterval}
                    />
                    <YAxis
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${v}`}
                      width={65}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                        color: '#f9fafb',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [`₹${val.toFixed(4)}`, 'NAV']}
                    />
                    <Line
                      type="monotone"
                      dataKey="nav"
                      stroke="#c9a84c"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#c9a84c' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
