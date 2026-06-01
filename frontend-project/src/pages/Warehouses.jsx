import { useEffect, useState } from 'react';
import api from '../api/axios';

const empty = { name: '', location: '', capacity: '', manager: '' };

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchWarehouses = async () => {
    try {
      const res = await api.get('/warehouses');
      setWarehouses(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWarehouses(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    setSaving(true);
    try {
      await api.post('/warehouses', form);
      setMsg('Warehouse added successfully.');
      setForm(empty);
      fetchWarehouses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add warehouse.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Warehouses</h1>
        <p className="text-slate-500 mt-1">Register storage locations.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form */}
        <div className="xl:col-span-2">
          <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl p-6">
            <h2 className="font-display font-semibold text-white text-base mb-5">Add Warehouse</h2>

            {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3 rounded-lg mb-4">{msg}</div>}
            {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { name: 'name', label: 'Warehouse Name', placeholder: 'e.g. Main Warehouse', required: true },
                { name: 'location', label: 'Location', placeholder: 'e.g. Kigali, Kimisagara' },
                { name: 'capacity', label: 'Capacity (units)', placeholder: '0', type: 'number' },
                { name: 'manager', label: 'Manager Name', placeholder: 'e.g. Jean Pierre' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">{f.label}</label>
                  <input
                    type={f.type || 'text'} name={f.name} value={form[f.name]} onChange={handleChange}
                    required={f.required} placeholder={f.placeholder}
                    className="w-full bg-[#111827] border border-[#1e2a42] text-white placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  />
                </div>
              ))}
              <button
                type="submit" disabled={saving}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:opacity-60 text-sm"
              >
                {saving ? 'Adding...' : 'Add Warehouse'}
              </button>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="xl:col-span-3">
          <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1e2a42] flex items-center justify-between">
              <h2 className="font-display font-semibold text-white text-base">All Warehouses</h2>
              <span className="text-xs text-slate-500 bg-[#141d2e] px-2.5 py-1 rounded-full">{warehouses.length} locations</span>
            </div>
            {loading ? (
              <div className="px-6 py-12 text-center text-slate-500 text-sm">Loading...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#141d2e]">
                      {['Name', 'Location', 'Capacity', 'Manager'].map(h => (
                        <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-6 py-3 font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {warehouses.length === 0 ? (
                      <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-600">No warehouses yet.</td></tr>
                    ) : warehouses.map(w => (
                      <tr key={w.id} className="border-b border-[#0f1828] hover:bg-[#111828] transition-colors">
                        <td className="px-6 py-3.5 text-white font-medium">{w.name}</td>
                        <td className="px-6 py-3.5 text-slate-400">{w.location || '—'}</td>
                        <td className="px-6 py-3.5 text-slate-400">{w.capacity ? Number(w.capacity).toLocaleString() : '—'}</td>
                        <td className="px-6 py-3.5 text-slate-400">{w.manager || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
