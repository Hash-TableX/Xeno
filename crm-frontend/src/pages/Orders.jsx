import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Plus, X } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ customerId: '', amount: '', category: '', purchaseDate: '' });

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/orders');
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/customers');
      setCustomers(data);
      if (data.length > 0) {
        setFormData(prev => ({ ...prev, customerId: data[0]._id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCustomers();
  }, []);

  const handleAddOrder = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/orders', {
        ...formData,
        amount: Number(formData.amount),
        purchaseDate: formData.purchaseDate || new Date()
      });
      setShowModal(false);
      setFormData(prev => ({ ...prev, amount: '', category: '', purchaseDate: '' }));
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert('Failed to add order.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Orders</h1>
          <p className="text-slate-400">Recent customer purchases.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Order
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-dark-800/50 text-slate-400">
              <tr>
                <th className="px-6 py-4 font-medium">Customer Name</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No orders found.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className="hover:bg-dark-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{o.customerId?.name || 'Deleted Customer'}</td>
                    <td className="px-6 py-4 text-slate-400">{o.customerId?.email || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-400">
                      <span className="px-2 py-1 bg-dark-700 rounded-md text-xs">{o.category || 'General'}</span>
                    </td>
                    <td className="px-6 py-4 text-green-400 font-medium">₹{o.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(o.purchaseDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-dark-800 border border-dark-700 rounded-2xl w-full max-w-md overflow-hidden animate-slide-up shadow-2xl">
            <div className="p-6 border-b border-dark-700 flex justify-between items-center bg-dark-900/50">
              <h2 className="text-xl font-bold text-white">Add New Order</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddOrder} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Select Customer</label>
                <select 
                  required 
                  value={formData.customerId} 
                  onChange={e => setFormData({...formData, customerId: e.target.value})} 
                  className="input-field bg-dark-900/90 text-white"
                >
                  <option value="" disabled>Select a customer...</option>
                  {customers.map(c => (
                    <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Amount (₹)</label>
                  <input required type="number" min="1" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="input-field" placeholder="e.g. 1500" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Category</label>
                  <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="input-field" placeholder="e.g. Electronics" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Purchase Date (Optional)</label>
                <input type="date" value={formData.purchaseDate} onChange={e => setFormData({...formData, purchaseDate: e.target.value})} className="input-field" />
                <p className="text-xs text-slate-500 mt-1">Leave empty for today's date.</p>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-dark-700 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
