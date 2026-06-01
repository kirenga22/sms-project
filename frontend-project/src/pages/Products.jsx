import { useEffect, useState } from 'react';
import api from '../api/axios';

const empty = { name: '', category: '', unit: '', unit_price: '', description: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    setSaving(true);
    try {
      await api.post('/products', form);
      setMsg('Product added successfully.');
      setForm(empty);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Products</h1>
        <p className="text-slate-500 mt-1">Register products in the system.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form */}
        <div className="xl:col-span-2">
          <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl p-6">
            <h2 className="font-display font-semibold text-white text-base mb-5">Add Product</h2>

            {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3 rounded-lg mb-4">{msg}</div>}
            {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { name: 'name', label: 'Product Name', placeholder: 'e.g. Rice 25kg', required: true },
                { name: 'category', label: 'Category', placeholder: 'e.g. Food, Construction' },
                { name: 'unit', label: 'Unit', placeholder: 'e.g. Bag, Box, Litre' },
                { name: 'unit_price', label: 'Unit Price (RWF)', placeholder: '0', type: 'number', required: true },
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
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Description</label>
                <textarea
                  name="description" value={form.description} onChange={handleChange} rows={3}
                  placeholder="Optional description..."
                  className="w-full bg-[#111827] border border-[#1e2a42] text-white placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all resize-none"
                />
              </div>
              <button
                type="submit" disabled={saving}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:opacity-60 text-sm"
              >
                {saving ? 'Adding...' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="xl:col-span-3">
          <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1e2a42] flex items-center justify-between">
              <h2 className="font-display font-semibold text-white text-base">All Products</h2>
              <span className="text-xs text-slate-500 bg-[#141d2e] px-2.5 py-1 rounded-full">{products.length} items</span>
            </div>
            {loading ? (
              <div className="px-6 py-12 text-center text-slate-500 text-sm">Loading...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#141d2e]">
                      {['Name', 'Category', 'Unit', 'Price (RWF)'].map(h => (
                        <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-6 py-3 font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-600">No products yet.</td></tr>
                    ) : products.map(p => (
                      <tr key={p.id} className="border-b border-[#0f1828] hover:bg-[#111828] transition-colors">
                        <td className="px-6 py-3.5 text-white font-medium">{p.name}</td>
                        <td className="px-6 py-3.5 text-slate-400">{p.category || '—'}</td>
                        <td className="px-6 py-3.5 text-slate-400">{p.unit || '—'}</td>
                        <td className="px-6 py-3.5 text-blue-400 font-semibold">{Number(p.unit_price).toLocaleString()}</td>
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
