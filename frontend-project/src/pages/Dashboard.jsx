import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function StatCard({ label, value, sub, color }) {
  return (
    <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl p-6">
      <div className={`text-xs font-semibold uppercase tracking-widest mb-3 ${color}`}>{label}</div>
      <div className="font-display text-3xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ products: 0, warehouses: 0, transactions: 0, totalIn: 0, totalOut: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prod, ware, trans] = await Promise.all([
          api.get('/products'),
          api.get('/warehouses'),
          api.get('/transactions'),
        ]);
        const txs = trans.data;
        const totalIn = txs.filter(t => t.transaction_type === 'stock_in').reduce((s, t) => s + t.quantity, 0);
        const totalOut = txs.filter(t => t.transaction_type === 'stock_out').reduce((s, t) => s + t.quantity, 0);
        setStats({
          products: prod.data.length,
          warehouses: ware.data.length,
          transactions: txs.length,
          totalIn,
          totalOut,
        });
        setRecent(txs.slice(0, 6));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="text-blue-400">{user?.fullname?.split(' ')[0]}</span>
        </h1>
        <p className="text-slate-500 mt-1">Here's what's happening in StockHub today.</p>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="text-slate-500 text-sm">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
            <StatCard label="Products" value={stats.products} sub="Registered items" color="text-blue-400" />
            <StatCard label="Warehouses" value={stats.warehouses} sub="Active locations" color="text-indigo-400" />
            <StatCard label="Transactions" value={stats.transactions} sub="All time" color="text-purple-400" />
            <StatCard label="Stock In" value={stats.totalIn.toLocaleString()} sub="Total units received" color="text-emerald-400" />
            <StatCard label="Stock Out" value={stats.totalOut.toLocaleString()} sub="Total units issued" color="text-rose-400" />
          </div>

          {/* Recent Transactions */}
          <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1e2a42]">
              <h2 className="font-display font-semibold text-white text-base">Recent Transactions</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#141d2e]">
                    {['Product', 'Warehouse', 'Type', 'Qty', 'Total (RWF)', 'Date'].map(h => (
                      <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-6 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-600">No transactions yet.</td></tr>
                  ) : recent.map(t => (
                    <tr key={t.id} className="border-b border-[#0f1828] hover:bg-[#111828] transition-colors">
                      <td className="px-6 py-3.5 text-white font-medium">{t.product_name}</td>
                      <td className="px-6 py-3.5 text-slate-400">{t.warehouse_name}</td>
                      <td className="px-6 py-3.5">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          t.transaction_type === 'stock_in'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}>
                          {t.transaction_type === 'stock_in' ? 'IN' : 'OUT'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-300">{t.quantity} {t.unit}</td>
                      <td className="px-6 py-3.5 text-slate-300">{Number(t.total_amount).toLocaleString()}</td>
                      <td className="px-6 py-3.5 text-slate-500">{new Date(t.transaction_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
