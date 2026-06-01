import { useEffect, useState } from 'react';
import api from '../api/axios';

const TABS = [
  { key: 'stock', label: 'Available Stock' },
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

export default function Reports() {
  const [tab, setTab] = useState('stock');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().toISOString().substring(0, 7));

  const fetchReport = async () => {
    setLoading(true);
    setData([]);
    try {
      let url = `/reports/${tab}`;
      if (tab === 'daily') url += `?date=${date}`;
      if (tab === 'monthly') url += `?month=${month}`;
      const res = await api.get(url);
      setData(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, [tab, date, month]);

  const totalIn = data.filter(d => d.transaction_type === 'stock_in').reduce((s, d) => s + Number(d.total_qty || d.available_stock || 0), 0);
  const totalOut = data.filter(d => d.transaction_type === 'stock_out').reduce((s, d) => s + Number(d.total_qty || 0), 0);
  const totalAmt = data.reduce((s, d) => s + Number(d.total_amount || 0), 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Reports</h1>
        <p className="text-slate-500 mt-1">Analyze stock movements and availability.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.key
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                : 'bg-[#0d1220] border border-[#1e2a42] text-slate-400 hover:text-white hover:border-[#2d3f5e]'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Filter row */}
      <div className="flex gap-4 mb-6 items-center flex-wrap">
        {tab === 'daily' && (
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-400 uppercase tracking-widest">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="bg-[#0d1220] border border-[#1e2a42] text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-all" />
          </div>
        )}
        {tab === 'monthly' && (
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-400 uppercase tracking-widest">Month</label>
            <input type="month" value={month} onChange={e => setMonth(e.target.value)}
              className="bg-[#0d1220] border border-[#1e2a42] text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-all" />
          </div>
        )}

        {/* Summary badges */}
        {tab !== 'stock' && (
          <div className="flex gap-3 ml-auto flex-wrap">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-xs font-semibold">
              IN: {totalIn.toLocaleString()} units
            </div>
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2 rounded-xl text-xs font-semibold">
              OUT: {totalOut.toLocaleString()} units
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-4 py-2 rounded-xl text-xs font-semibold">
              Total: {totalAmt.toLocaleString()} RWF
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#0d1220] border border-[#1e2a42] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1e2a42] flex items-center justify-between">
          <h2 className="font-display font-semibold text-white text-base">
            {TABS.find(t => t.key === tab)?.label} Report
          </h2>
          <span className="text-xs text-slate-500 bg-[#141d2e] px-2.5 py-1 rounded-full">{data.length} rows</span>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-slate-500 text-sm">Loading report...</div>
        ) : data.length === 0 ? (
          <div className="px-6 py-16 text-center text-slate-600 text-sm">No data for selected period.</div>
        ) : tab === 'stock' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#141d2e]">
                  {['Product', 'Warehouse', 'Stock In', 'Stock Out', 'Available', 'Unit Price (RWF)'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-6 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={i} className="border-b border-[#0f1828] hover:bg-[#111828] transition-colors">
                    <td className="px-6 py-3.5 text-white font-medium">{d.name}</td>
                    <td className="px-6 py-3.5 text-slate-400">{d.warehouse_name}</td>
                    <td className="px-6 py-3.5 text-emerald-400 font-semibold">{Number(d.total_in).toLocaleString()}</td>
                    <td className="px-6 py-3.5 text-rose-400 font-semibold">{Number(d.total_out).toLocaleString()}</td>
                    <td className="px-6 py-3.5">
                      <span className="text-blue-400 font-bold text-base">{Number(d.available_stock).toLocaleString()}</span>
                      <span className="text-slate-500 text-xs ml-1">{d.unit}</span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300">{Number(d.unit_price).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#141d2e]">
                  {['Product', 'Warehouse', 'Type', 'Total Qty', 'Total Amount (RWF)'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-widest px-6 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((d, i) => (
                  <tr key={i} className="border-b border-[#0f1828] hover:bg-[#111828] transition-colors">
                    <td className="px-6 py-3.5 text-white font-medium">{d.product_name}</td>
                    <td className="px-6 py-3.5 text-slate-400">{d.warehouse_name}</td>
                    <td className="px-6 py-3.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        d.transaction_type === 'stock_in' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                      }`}>
                        {d.transaction_type === 'stock_in' ? 'IN' : 'OUT'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300">{Number(d.total_qty).toLocaleString()} {d.unit}</td>
                    <td className="px-6 py-3.5 text-blue-400 font-semibold">{Number(d.total_amount).toLocaleString()}</td>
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
