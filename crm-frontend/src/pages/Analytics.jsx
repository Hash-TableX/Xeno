import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { RefreshCw, Send, CheckCircle, Eye, MousePointerClick, XCircle, Clock } from 'lucide-react';

const COLORS = {
  PENDING: '#f59e0b',
  SENT: '#3b82f6',
  DELIVERED: '#10b981',
  OPENED: '#8b5cf6',
  READ: '#8b5cf6',
  CLICKED: '#ec4899',
  FAILED: '#ef4444'
};

const ICONS = {
  PENDING: Clock,
  SENT: Send,
  DELIVERED: CheckCircle,
  OPENED: Eye,
  'READ/CLICKED': MousePointerClick,
  FAILED: XCircle
};

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/receipt/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5s for live updates
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="text-slate-400">Loading analytics...</div>;
  if (!data) return <div className="text-slate-400">No data available.</div>;

  const { statusCounts, totalMessages, totalCampaigns } = data;

  const pieData = Object.entries(statusCounts)
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({ name: status, value: count }));

  const successRate = totalMessages > 0 ? (((statusCounts.DELIVERED + statusCounts.OPENED + statusCounts.READ + statusCounts.CLICKED) / totalMessages) * 100).toFixed(1) : 0;
  
  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Campaign Analytics</h1>
          <p className="text-slate-400">Live delivery and engagement metrics powered by channel simulator webhooks.</p>
        </div>
        <button onClick={fetchData} className="btn-secondary flex items-center gap-2">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-slate-400 mb-2">Total Campaigns</h3>
          <p className="text-4xl font-bold text-white">{totalCampaigns}</p>
        </div>
        <div className="glass-card p-6">
          <h3 className="text-slate-400 mb-2">Total Messages Sent</h3>
          <p className="text-4xl font-bold text-white">{totalMessages}</p>
        </div>
        <div className="glass-card p-6">
          <h3 className="text-slate-400 mb-2">Delivery Success Rate</h3>
          <p className="text-4xl font-bold text-green-400">{successRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-6">Status Breakdown</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold text-white mb-6">Engagement Pipeline</h2>
          <div className="space-y-4">
            {[
              { label: 'PENDING', count: statusCounts.PENDING || 0 },
              { label: 'SENT', count: (statusCounts.SENT || 0) + (statusCounts.DELIVERED || 0) + (statusCounts.OPENED || 0) + (statusCounts.READ || 0) + (statusCounts.CLICKED || 0) },
              { label: 'DELIVERED', count: (statusCounts.DELIVERED || 0) + (statusCounts.OPENED || 0) + (statusCounts.READ || 0) + (statusCounts.CLICKED || 0) },
              { label: 'OPENED', count: (statusCounts.OPENED || 0) + (statusCounts.READ || 0) + (statusCounts.CLICKED || 0) },
              { label: 'READ/CLICKED', count: (statusCounts.READ || 0) + (statusCounts.CLICKED || 0) },
              { label: 'FAILED', count: statusCounts.FAILED || 0 }
            ].map(stage => {
              const Icon = ICONS[stage.label];
              // For pie chart colors we can map READ/CLICKED to CLICKED's color
              const colorKey = stage.label === 'READ/CLICKED' ? 'CLICKED' : stage.label;
              const percentage = totalMessages > 0 ? (stage.count / totalMessages) * 100 : 0;
              
              return (
                <div key={stage.label} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-dark-800" style={{ color: COLORS[colorKey] }}>
                    <Icon size={16} />
                  </div>
                  <div className="w-28 text-sm font-medium text-slate-300">{stage.label}</div>
                  <div className="flex-1 h-3 bg-dark-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${percentage}%`, backgroundColor: COLORS[colorKey] }}
                    ></div>
                  </div>
                  <div className="w-12 text-right text-sm text-slate-400">{stage.count}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
