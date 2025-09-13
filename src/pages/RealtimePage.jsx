import { useEffect, useState, useRef, useMemo } from 'react';
import { fetchTransactions } from '../lib/apiClient.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';

const POLL_INTERVAL = 8000; // 8s

export default function RealtimePage(){
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(true);
  const timerRef = useRef(null);

  function load(){
    setLoading(true); setError('');
    fetchTransactions({"limit":-1})
      .then(res => {
        const list = res.data.transactions || res.results || [];
        setData(list);
      })
      .catch(e=> setError(e.response?.data?.message || e.message))
      .finally(()=> setLoading(false));
  }

  useEffect(()=>{ load(); }, []);
  useEffect(()=>{
    if(polling){
      timerRef.current = setInterval(()=> load(), POLL_INTERVAL);
      return () => clearInterval(timerRef.current);
    }
    if(timerRef.current) clearInterval(timerRef.current);
  }, [polling]);

  const metrics = useMemo(()=>{
    const total = data.length;
    const byStatus = data.reduce((acc, t)=>{ const k = (t.status||'unknown').toLowerCase(); acc[k]=(acc[k]||0)+1; return acc; }, {});
    const amountTotal = data.reduce((sum, t)=> sum + (Number(t.amount || t.order_amount)||0), 0);
    const schools = new Set(data.map(t=> t.school_id).filter(Boolean)).size;
    return { total, byStatus, amountTotal, schools };
  }, [data]);

  // Prepare chart data
  const chartData = useMemo(()=>{
    const entries = Object.entries(metrics.byStatus);
    const max = Math.max(1, ...entries.map(e=> e[1]));
    return entries.map(([k,v])=> ({ key:k, value:v, pct: (v/max) }));
  }, [metrics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center">
        <button className="btn btn-primary text-xs" onClick={()=>load()} disabled={loading}>{loading ? 'Refreshing...' : 'Manual Refresh'}</button>
        <button className="btn btn-secondary text-xs" onClick={()=> setPolling(p=>!p)}>{polling ? 'Pause Auto-Refresh' : 'Resume Auto-Refresh'}</button>
        <div className="text-xs text-gray-500">Auto refresh every {POLL_INTERVAL/1000}s</div>
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Transactions" value={metrics.total} />
        <MetricCard label="Total Amount" value={metrics.amountTotal.toFixed(2)} prefix="$" />
        <MetricCard label="Unique Schools" value={metrics.schools} />
        <MetricCard label="Statuses" value={Object.keys(metrics.byStatus).length} />
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-4 space-y-4">
          <h3 className="text-sm font-semibold">Status Distribution</h3>
          {chartData.length ? (
            <div className="space-y-3">
              {chartData.map(d => (
                <div key={d.key} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="capitalize font-medium text-gray-700 dark:text-gray-300">{d.key}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{d.value}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 dark:from-indigo-400 dark:to-purple-500 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${d.pct * 100}%` }}
                    ></div>
                  </div>
                  <div className="text-right text-[10px] text-gray-500 dark:text-gray-400">
                    {((d.value / chartData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          ) : <div className="text-xs text-gray-500">No data</div>}
        </div>
        <div className="card p-4 space-y-4">
          <h3 className="text-sm font-semibold">Latest Transactions</h3>
          <div className="space-y-2 max-h-60 overflow-auto pr-2">
            {data.slice(0,20).map(t => (
              <div key={t.collect_request_id || t.order_id} className="flex items-center justify-between text-xs border-b last:border-0 border-gray-200 dark:border-gray-700 py-1">
                <div className="truncate flex-1 pr-2 font-mono">{t.order_id}</div>
                <StatusBadge status={t.status} />
                <div className="w-16 text-right">{Number(t.amount||t.order_amount)||0}</div>
              </div>
            ))}
            {!data.length && <div className="text-xs text-gray-500">No transactions</div>}
          </div>
        </div>
      </div>
      <div className="card p-4 space-y-2">
        <h3 className="text-sm font-semibold">Status Summary</h3>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(metrics.byStatus).map(([k,v]) => (
            <div key={k} className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center gap-2">
              <span className="font-medium capitalize">{k}</span>
              <span className="text-gray-500">{v}</span>
            </div>
          ))}
          {!Object.keys(metrics.byStatus).length && <div className="text-gray-500">No status data</div>}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, prefix='' }){
  return (
    <div className="card p-4 flex flex-col gap-1">
      <div className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400 font-medium">{label}</div>
      <div className="text-2xl font-semibold">{prefix}{value}</div>
    </div>
  );
}
