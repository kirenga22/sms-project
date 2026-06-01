import { useEffect, useState } from 'react';
import api from '../api/axios';

const empty = {
  product_id: '', warehouse_id: '', transaction_type: 'stock_in',
  quantity: '', unit_price: '', notes: '',
  transaction_date: new Date().toISOString().split('T')[0],
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchAll = async () => {
    try {
      const [tx, pr, wh] = await Promise.all([
        api.get('/transactions'),
        api.get('/products'),
        api.get('/warehouses'),
      ]);
      setTransactions(tx.data);
      setProducts(pr.data);
      setWarehouses(wh.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/transactions/${editId}`, form);
        setMsg('Transaction updated.');
      } else {
        await api.post('/transactions', form);
        setMsg('Transaction recorded.');
      }
      setForm(empty); setEditId(null);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save transaction.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (t) => {
    setEditId(t.id);
    setForm({
      product_id: t.product_id, warehouse_id: t.warehouse_id,
      transaction_type: t.transaction_type, quantity: t.quantity,
      unit_price: t.unit_price, notes: t.notes || '',
      transaction_date: t.transaction_date?.split('T')[0] || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      setMsg('Transaction deleted.');
      fetchAll();
    } catch (err) {
      setError('Failed to delete transaction.');
    }
    setDeleteId(null);
  };

  const cancelEdit = () => { setForm(empty); setEditId(null); };

  const inputCls = "w-full bg-[#111827] border border-[#1e2a42] text-white placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all";

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Transactions</h1>
        <p className="text-slate-500 mt-1">Record and manage all stock movements.</p>
      </div>

      {/* Form */}
      <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl p-6 mb-6">
        <h2 className="font-display font-semibold text-white text-base mb-5">
          {editId ? 'Edit Transaction' : 'New Transaction'}
        </h2>

        {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3 rounded-lg mb-4">{msg}</div>}
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Product</label>
            <select name="product_id" value={form.product_id} onChange={handleChange} required className={inputCls}>
              <option value="">Select product</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Warehouse</label>
            <select name="warehouse_id" value={form.warehouse_id} onChange={handleChange} required className={inputCls}>
              <option value="">Select warehouse</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Type</label>
            <select name="transaction_type" value={form.transaction_type} onChange={handleChange} className={inputCls}>
              <option value="stock_in">Stock In</option>
              <option value="stock_out">Stock Out</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Date</label>
            <input type="date" name="transaction_date" value={form.transaction_date} onChange={handleChange} required className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Quantity</label>
            <input type="number" name="quantity" value={form.quantity} onChange={handleChange} required min="1" placeholder="0" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Unit Price (RWF)</label>
            <input type="number" name="unit_price" value={form.unit_price} onChange={handleChange} required min="0" placeholder="0" className={inputCls} />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-widest">Notes</label>
            <input type="text" name="notes" value={form.notes} onChange={handleChange} placeholder="Optional notes..." className={inputCls} />
          </div>

          <div className="md:col-span-2 lg:col-span-4 flex gap-3 pt-1">
            <button type="submit" disabled={saving}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:opacity-60 text-sm">
              {saving ? 'Saving...' : editId ? 'Update' : 'Record Transaction'}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit}
                className="bg-[#141d2e] hover:bg-[#1e2a42] text-slate-300 font-semibold px-6 py-2.5 rounded-xl transition-all text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1e2a42] flex items-center justify-between">
          <h2 className="font-display font-semibold text-white text-base">All Transactions</h2>
          <span className="text-xs text-slate-500 bg-[#141d2e] px-2.5 py-1 rounded-full">{transactions.length} records</span>
        </div>
        {loading ? (
          <div className="px-6 py-12 text-center text-slate-500 text-sm">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#141d2e]">
                  {['Product', 'Warehouse', 'Type', 'Qty', 'Unit Price', 'Total (RWF)', 'Date', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-5 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-10 text-center text-slate-600">No transactions yet.</td></tr>
                ) : transactions.map(t => (
                  <tr key={t.id} className={`border-b border-[#0f1828] transition-colors ${editId === t.id ? 'bg-blue-500/5' : 'hover:bg-[#111828]'}`}>
                    <td className="px-5 py-3 text-white font-medium">{t.product_name}</td>
                    <td className="px-5 py-3 text-slate-400">{t.warehouse_name}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        t.transaction_type === 'stock_in' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                      }`}>
                        {t.transaction_type === 'stock_in' ? 'IN' : 'OUT'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-300">{t.quantity}</td>
                    <td className="px-5 py-3 text-slate-400">{Number(t.unit_price).toLocaleString()}</td>
                    <td className="px-5 py-3 text-blue-400 font-semibold">{Number(t.total_amount).toLocaleString()}</td>
                    <td className="px-5 py-3 text-slate-500">{new Date(t.transaction_date).toLocaleDateString()}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(t)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 transition-colors font-medium">
                          Edit
                        </button>
                        {deleteId === t.id ? (
                          <div className="flex gap-1">
                            <button onClick={() => handleDelete(t.id)}
                              className="text-xs px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-medium">
                              Confirm
                            </button>
                            <button onClick={() => setDeleteId(null)}
                              className="text-xs px-2.5 py-1.5 rounded-lg bg-[#141d2e] text-slate-400 hover:bg-[#1e2a42] transition-colors">
                              No
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteId(t.id)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors font-medium">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
