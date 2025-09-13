import { useState, useEffect, useMemo } from 'react';
import { fetchTransactionsBySchool, fetchTransactions } from '../lib/apiClient.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import Pagination from '../components/ui/Pagination.jsx';

const PAGE_SIZE = 20;

export default function SchoolTransactionsPage(){
  const [schoolId, setSchoolId] = useState('');
  const [schools, setSchools] = useState([]);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load list of schools from global transactions quickly (can be optimized by dedicated endpoint)
  useEffect(()=>{
    fetchTransactions({ limit: 200 })
      .then(res => {
        const transactions = res.data?.transactions || [];
        
        const unique = Array.from(new Set(transactions.map(t => t.school_id).filter(Boolean)));
        setSchools(unique);
      })
      .catch(()=>{});
  }, []);

  useEffect(()=>{
    if(!schoolId) { setData([]); return; }
    setLoading(true); setError('');
    fetchTransactionsBySchool(schoolId, { page, limit: PAGE_SIZE })
      .then(res => {
        const transactions = res.data?.transactions || [];

        setData(transactions);
        setTotal(res.data?.total_count || transactions.length);
      })
      .catch(e=> setError(e.response?.data?.message || e.message))
      .finally(()=> setLoading(false));
  }, [schoolId, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="card p-4 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-300">School ID</label>
          <select value={schoolId} onChange={e=> { setSchoolId(e.target.value); setPage(1); }} className="input text-xs">
            <option value="">Select a school</option>
            {schools.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <button className="btn btn-secondary text-xs" disabled={!schoolId} onClick={()=> setPage(1)}>Reload</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="">
          <table className="table-base">
            <thead>
              <tr>
                <th>collect_id</th>
                <th>gateway</th>
                <th>order_amount</th>
                <th>transaction_amount</th>
                <th>status</th>
                <th>custom_order_id</th>
              </tr>
            </thead>
            <tbody className=''>
              {!schoolId && <tr><td colSpan={6} className="text-center py-10 text-sm text-gray-500">Select a school to view transactions</td></tr>}
              {loading && <tr><td colSpan={6} className="text-center py-10">Loading...</td></tr>}
              {!loading && schoolId && !data.length && <tr><td colSpan={6} className="text-center py-10 text-sm text-gray-500">No transactions found</td></tr>}
              {data.map(row => (
                <tr key={row.collect_request_id || row.order_id} className="overflow-x-hidden hover:bg-gray-50 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-gray-900/50 duration-500 transition-all dark:hover:bg-gray-800/50 group transform hover:scale-[1.02] hover:z-10 relative">
                  <td className="font-mono text-xs">{row.collect_request_id}</td>
                  <td className="text-xs">{row.gateway_name}</td>
                  <td className="text-xs">{row.amount || row.order_amount}</td>
                  <td className="text-xs">{row.transaction_amount || '-'}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td className="font-mono text-xs">{row.order_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {schoolId && <div className="p-4"><Pagination page={page} totalPages={totalPages} onPage={setPage} /></div>}
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
    </div>
  );
}
