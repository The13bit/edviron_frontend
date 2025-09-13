import { useEffect, useState, useMemo } from 'react';
import { fetchTransactions } from '../lib/apiClient.js';
import MultiSelect from '../components/ui/MultiSelect.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import DateRangePicker from '../components/ui/DateRangePicker.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';

const PAGE_SIZE = 20;

export default function TransactionsPage(){
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState([]);
  const [schools, setSchools] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [dir, setDir] = useState('desc');

  const statusKey = status.join(',');
  const schoolsKey = schools.join(',');

  useEffect(()=>{
    setLoading(true); setError('');
    const params = { page, limit: PAGE_SIZE, q, status: statusKey, schools: schoolsKey, from, to, sort, dir };
    fetchTransactions(params)
      .then(res => {
        // Expecting res.data or res.results shape; adapt based on backend actual response
        const list = res.data;
        setData(list);
        setTotal(res.data.total_count);
      })
      .catch(e=> setError(e.response?.data?.message || e.message))
      .finally(()=> setLoading(false));
  }, [page, q, statusKey, schoolsKey, from, to, sort, dir]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const statusOptions = [ 'success','pending','failed','processing' ].map(s=>({ value:s, label:s }));
  console.log(data)
  const schoolOptions = useMemo(()=>{
    const unique = Array.from(new Set(data.transactions?.map(d=>d.school_id).filter(Boolean)));
    return unique.map(s=>({ value:s, label:s }));
  }, [data]);

  const columns = [
    { key:'collect_request_id', label:'collect_id' },
    { key:'school_id', label:'school_id' },
    { key:'gateway_name', label:'gateway' },
    { key:'order_amount', label:'order_amount' },
    { key:'transaction_amount', label:'transaction_amount' },
    { key:'status', label:'status' },
    { key:'order_id', label:'custom_order_id' }
  ];

  function toggleSort(col){
    if(sort === col){ 
      setSort(col); 
      setDir(dir === 'asc' ? 'desc' : 'asc'); 
      setPage(1); 
    } else {
      setSort(col); 
      setDir('asc'); 
      setPage(1);
    }
  }
  let filtered =[]
  if(data.transactions){
    filtered = data.transactions?.filter(row => {
    if(q && !Object.values(row).some(v=> String(v||'').toLowerCase().includes(q.toLowerCase()))) return false;
    if(status.length && !status.includes(String(row.status).toLowerCase())) return false;
    if(schools.length && !schools.includes(String(row.school_id))) return false;
    return true;
  });
  }else{
    filtered = []
  }
  

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-end card p-4">
        <div className="flex flex-col gap-2 w-full md:w-40">
          <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Search</label>
          <input value={q} onChange={e=> { setQ(e.target.value);  }} placeholder="Search" className="input text-xs" />
        </div>
        <div className="w-full md:w-48"><MultiSelect label="Status" options={statusOptions} selected={status} onChange={v=> { setStatus(v);  }} /></div>
        <div className="w-full md:w-56"><MultiSelect label="Schools" options={schoolOptions} selected={schools} onChange={v=> { setSchools(v);  }} /></div>
        <div className="w-full md:w-60"><DateRangePicker label="Date Range" value={{ from, to }} onChange={v=> { setFrom(v.from); setTo(v.to);  }} /></div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary text-xs" onClick={()=> { setQ(''); setStatus([]); setSchools([]); setFrom(''); setTo(''); setPage(1); }}>Reset</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                {columns.map(c => (
                  <th key={c.key} onClick={()=>toggleSort(c.key)} className="cursor-pointer select-none">
                    <div className="flex items-center gap-1">{c.label}{sort===c.key && <span className="text-[10px]">{dir==='asc'?'▲':'▼'}</span>}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={columns.length} className="text-center py-10"><div className="flex justify-center"><div className="skeleton h-6 w-6 mr-2" /> Loading...</div></td></tr>
              )}
              {!loading && !filtered.length && (
                <tr><td colSpan={columns.length} className="text-center py-10 text-sm text-gray-500">No transactions found</td></tr>
              )}
              {!loading && filtered.map(row => (
               <tr key={row.collect_id || row.custom_order_id} className="hover:bg-gray-50 hover:shadow-xl hover:shadow-gray-200/50 dark:hover:shadow-gray-900/50 duration-500 transition-all dark:hover:bg-gray-800/50 group transform hover:scale-[1.02] hover:z-10 relative">
                  <td className="font-mono text-xs group-hover:rounded-l-lg transition-all duration-300">{row.collect_id}</td>
                  <td className="font-mono text-xs group-hover:transition-all group-hover:duration-300">{row.school_id}</td>
                  <td className="text-xs group-hover:transition-all group-hover:duration-300">{row.gateway}</td>
                  <td className="text-xs group-hover:transition-all group-hover:duration-300">{row.amount || row.order_amount}</td>
                  <td className="text-xs group-hover:transition-all group-hover:duration-300">{row.transaction_amount || '-'}</td>
                  <td className="group-hover:transition-all group-hover:duration-300"><StatusBadge status={row.status} /></td>
                  <td className="font-mono text-xs group-hover:rounded-r-lg transition-all duration-300">{row.custom_order_id }</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4">
          <Pagination page={page} totalPages={totalPages} onPage={p=> setPage(p)} />
        </div>
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
    </div>
  );
}
