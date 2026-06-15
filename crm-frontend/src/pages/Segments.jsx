import { useState } from 'react';
import axios from 'axios';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Segments = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSegment = async (e) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/segment', { query });
      setResult(data);
    } catch (err) {
      console.error(err);
      alert('Failed to generate segment');
    } finally {
      setLoading(false);
    }
  };

  const proceedToCampaign = () => {
    navigate('/campaigns', { state: { segmentData: result } });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 shadow-lg shadow-brand-500/20 mb-6">
          <Sparkles size={32} className="text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">AI Audience Segmentation</h1>
        <p className="text-slate-400 text-lg">Describe the audience you want to reach in plain English.</p>
      </div>

      <div className="glass-panel p-2">
        <form onSubmit={handleSegment} className="relative">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Customers from Delhi who spent above 10000" 
            className="w-full bg-transparent border-none text-white px-6 py-4 text-lg focus:outline-none focus:ring-0 placeholder:text-slate-600"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            <button 
              type="submit" 
              disabled={loading || !query}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
              Generate Audience
            </button>
          </div>
        </form>
      </div>

      <div className="flex gap-2 justify-center text-sm">
        <span className="text-slate-500">Try:</span>
        <button onClick={() => setQuery('Customers who spent more than 5000')} className="text-brand-400 hover:text-brand-300">Customers who spent more than 5000</button>
        <span className="text-slate-600">•</span>
        <button onClick={() => setQuery('Customers inactive for 60 days')} className="text-brand-400 hover:text-brand-300">Customers inactive for 60 days</button>
      </div>

      {result && (
        <div className="glass-panel p-8 animate-slide-up mt-8">
          <div className="flex justify-between items-center mb-6 border-b border-dark-700 pb-4">
            <div>
              <h3 className="text-xl font-bold text-white">Audience Found</h3>
              <p className="text-slate-400 text-sm mt-1">Found {result.matchedCount} customers matching your criteria.</p>
            </div>
            {result.matchedCount > 0 && (
              <button onClick={proceedToCampaign} className="btn-primary flex items-center gap-2">
                Use in Campaign <ArrowRight size={18} />
              </button>
            )}
          </div>
          
          <div className="bg-dark-900 rounded-lg p-4 mb-6 font-mono text-sm text-brand-300">
            {JSON.stringify(result.filter, null, 2)}
          </div>

          {result.customers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.customers.slice(0, 6).map(c => (
                <div key={c._id} className="bg-dark-800/50 border border-dark-700 rounded-xl p-4">
                  <h4 className="font-medium text-slate-200">{c.name}</h4>
                  <p className="text-sm text-slate-400">{c.email}</p>
                  <p className="text-xs text-slate-500 mt-2">Spent: ₹{c.totalSpent}</p>
                </div>
              ))}
              {result.matchedCount > 6 && (
                <div className="bg-dark-800/30 border border-dark-700 border-dashed rounded-xl p-4 flex items-center justify-center text-slate-500">
                  + {result.matchedCount - 6} more
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Segments;
