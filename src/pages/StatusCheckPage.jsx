import { useState } from 'react';
import { checkTransactionStatus } from '../lib/apiClient.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';

export default function StatusCheckPage(){
  const [orderId, setOrderId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function submit(e){
    e.preventDefault();
    if(!orderId) return;
    setLoading(true); setError(''); setResult(null);
    checkTransactionStatus(orderId)
      .then(res => setResult(res.data || res))
      .catch(e=> setError(e.response?.data?.message || e.message))
      .finally(()=> setLoading(false));
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="card p-4 space-y-4 max-w-xl">
        <div>
          <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-300">Custom Order ID</label>
            <input value={orderId} onChange={e=>setOrderId(e.target.value)} placeholder="Enter custom order id" className="input text-xs" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={!orderId || loading} className="btn btn-primary text-xs">{loading ? 'Checking...' : 'Check Status'}</button>
          <button type="button" onClick={()=> { setOrderId(''); setResult(null); setError(''); }} className="btn btn-secondary text-xs">Reset</button>
        </div>
      </form>
      {error && <div className="text-sm text-red-600">{error}</div>}
      {result && (
        <div className="card p-4 space-y-3 max-w-2xl">
          <h3 className="text-sm font-semibold flex items-center gap-2">Result <StatusBadge status={result.status} /></h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {Object.entries(result).map(([k,v]) => (
              <div key={k} className="p-2 rounded bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                <div className="font-medium text-gray-600 dark:text-gray-300">{k}</div>
                <div className="font-mono break-all text-gray-800 dark:text-gray-200">{String(typeof v === 'object' ? JSON.stringify(v) : v)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
