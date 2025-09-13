import { useState, useEffect } from 'react';

export default function DateRangePicker({ label, value, onChange }){
  const [local, setLocal] = useState(value || { from: '', to: '' });
  useEffect(()=> setLocal(value||{from:'',to:''}), [value]);
  useEffect(()=>{ const t = setTimeout(()=> onChange(local), 400); return ()=>clearTimeout(t); }, [local, onChange]);
  return (
    <div>
      {label && <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-300">{label}</label>}
      <div className="flex items-center gap-2">
        <input type="date" value={local.from} onChange={e=>setLocal(p=>({...p, from:e.target.value}))} className="input text-xs" />
        <span className="text-xs text-gray-500">→</span>
        <input type="date" value={local.to} onChange={e=>setLocal(p=>({...p, to:e.target.value}))} className="input text-xs" />
      </div>
    </div>
  );
}
