import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, IndianRupee, TrendingUp, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({ customers: 0, revenue: 0, campaigns: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    // In a real app, we would fetch from /api/stats
    // For now we'll fetch customers and calculate
    const fetchData = async () => {
      try {
        const [custRes, campRes] = await Promise.all([
          axios.get('http://localhost:5000/api/customers'),
          axios.get('http://localhost:5000/api/campaigns')
        ]);
        const revenue = custRes.data.reduce((acc, curr) => acc + curr.totalSpent, 0);
        setStats({ customers: custRes.data.length, revenue, campaigns: campRes.data.length });
      } catch (err) {
        console.error("Failed to load stats", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-slate-400">Here's what's happening with your customers today.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-brand-500/20 rounded-full blur-2xl group-hover:bg-brand-500/30 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <h3 className="text-slate-400 font-medium">Total Customers</h3>
            <div className="p-2 bg-dark-700 rounded-lg">
              <Users className="text-brand-400" size={20} />
            </div>
          </div>
          <p className="text-4xl font-bold text-white relative z-10">{stats.customers}</p>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <h3 className="text-slate-400 font-medium">Total Revenue</h3>
            <div className="p-2 bg-dark-700 rounded-lg">
              <IndianRupee className="text-green-400" size={20} />
            </div>
          </div>
          <p className="text-4xl font-bold text-white relative z-10">₹{stats.revenue.toLocaleString()}</p>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <h3 className="text-slate-400 font-medium">Active Campaigns</h3>
            <div className="p-2 bg-dark-700 rounded-lg">
              <TrendingUp className="text-purple-400" size={20} />
            </div>
          </div>
          <p className="text-4xl font-bold text-white relative z-10">{stats.campaigns}</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="glass-panel p-8 relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-brand-600 to-brand-400 rounded-xl shadow-lg shadow-brand-500/30">
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-2">AI Recommendation</h2>
              <p className="text-slate-300 leading-relaxed max-w-3xl">
                "Customers inactive for 90+ days represent a high re-engagement opportunity. 
                Consider running a targeted SMS campaign with a 15% discount code to bring them back."
              </p>
              <button onClick={() => navigate('/campaigns')} className="mt-4 btn-primary text-sm">Create Campaign</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
