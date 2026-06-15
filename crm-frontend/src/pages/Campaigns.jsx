import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bot, Send, Loader2, Sparkles } from 'lucide-react';

const Campaigns = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const prefilledSegment = location.state?.segmentData || null;

  const [campaignName, setCampaignName] = useState('');
  const [goal, setGoal] = useState('');
  const [channel, setChannel] = useState('Email');
  const [generatedMessages, setGeneratedMessages] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [campaignsList, setCampaignsList] = useState([]);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/campaigns');
        setCampaignsList(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCampaigns();
  }, []);

  const handleGenerate = async () => {
    if (!goal) return;
    setGenerating(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/generate', { goal });
      setGeneratedMessages(data);
    } catch (err) {
      console.error(err);
      alert('Failed to generate messages');
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!campaignName || !prefilledSegment || !generatedMessages) return;
    setSending(true);
    try {
      await axios.post('http://localhost:5000/api/campaigns', {
        name: campaignName,
        criteria: prefilledSegment.criteria,
        filter: prefilledSegment.filter,
        channel,
        messageTemplate: generatedMessages[channel.toLowerCase()]
      });
      alert('Campaign dispatched!');
      navigate('/analytics');
    } catch (err) {
      console.error(err);
      alert('Failed to send campaign');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <div className="flex justify-between items-center border-b border-dark-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Create Campaign</h1>
          <p className="text-slate-400">Draft messages with AI and dispatch to your audience.</p>
        </div>
      </div>

      {!prefilledSegment && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 p-4 rounded-xl flex items-center gap-3">
          <Sparkles size={20} />
          <p>Please go to AI Segments to select an audience first.</p>
          <button onClick={() => navigate('/segments')} className="ml-auto btn-secondary text-sm">Go to Segments</button>
        </div>
      )}

      {prefilledSegment && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Settings */}
          <div className="space-y-6">
            <div className="glass-panel p-6 space-y-4">
              <h2 className="text-xl font-bold text-white mb-4">Campaign Details</h2>
              
              <div>
                <label className="block text-sm text-slate-400 mb-2">Campaign Name</label>
                <input 
                  type="text" 
                  value={campaignName}
                  onChange={e => setCampaignName(e.target.value)}
                  placeholder="e.g. Summer Sale 2026" 
                  className="input-field" 
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Selected Audience</label>
                <div className="bg-dark-900/50 p-3 rounded-lg border border-dark-700">
                  <p className="text-white font-medium">Criteria: {prefilledSegment.criteria}</p>
                  <p className="text-sm text-brand-400 mt-1">{prefilledSegment.matchedCount} customers matched</p>
                </div>
              </div>
            </div>

            <div className="glass-panel p-6 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Bot className="text-brand-500" size={24} />
                <h2 className="text-xl font-bold text-white">AI Message Generator</h2>
              </div>
              
              <div>
                <label className="block text-sm text-slate-400 mb-2">Campaign Goal / Offer</label>
                <textarea 
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  placeholder="e.g. Promote our new coffee flavor with a 10% discount code NEWBREW" 
                  className="input-field h-24 resize-none"
                ></textarea>
              </div>

              <button 
                onClick={handleGenerate} 
                disabled={generating || !goal}
                className="btn-primary w-full flex justify-center items-center gap-2"
              >
                {generating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                Generate Message Variants
              </button>
            </div>
          </div>

          {/* Right Column: Preview & Send */}
          <div className="space-y-6">
            <div className="glass-panel p-6 min-h-[400px] flex flex-col">
              <h2 className="text-xl font-bold text-white mb-4">Message Preview & Channel</h2>
              
              {generatedMessages ? (
                <div className="space-y-6 flex-1">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Select Channel</label>
                    <div className="flex gap-2">
                      {['Email', 'SMS', 'WhatsApp', 'RCS'].map(ch => (
                        <button
                          key={ch}
                          onClick={() => setChannel(ch)}
                          className={`flex-1 py-2 rounded-lg text-sm transition-all ${channel === ch ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'bg-dark-800 text-slate-400 hover:bg-dark-700'}`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 flex-1">
                    <div className="text-slate-300 whitespace-pre-wrap font-medium leading-relaxed">
                      {generatedMessages[channel.toLowerCase()]}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-dark-800 flex items-center justify-center">
                    <Bot size={24} className="text-slate-600" />
                  </div>
                  <p>Generate messages to see previews here.</p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-dark-800">
                <button 
                  onClick={handleSend}
                  disabled={sending || !generatedMessages || !campaignName}
                  className={`w-full py-3 rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-all shadow-xl ${
                    generatedMessages && campaignName ? 'bg-gradient-to-r from-green-500 to-green-400 hover:from-green-400 hover:to-green-300 text-dark-900 shadow-green-500/30' : 'bg-dark-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {sending ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
                  Send Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Campaign History */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-white mb-6">Recent Campaigns</h2>
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-left text-sm">
             <thead className="bg-dark-800/50 text-slate-400">
              <tr>
                <th className="px-6 py-4 font-medium">Campaign Name</th>
                <th className="px-6 py-4 font-medium">Channel</th>
                <th className="px-6 py-4 font-medium">Audience Size</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {campaignsList.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500">No campaigns yet.</td></tr>
              ) : (
                campaignsList.map(c => (
                   <tr key={c._id} className="hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{c.name}</td>
                    <td className="px-6 py-4 text-brand-400">{c.channel}</td>
                    <td className="px-6 py-4 text-slate-300">{c.audienceCount}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                   </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Campaigns;
