import { useState, useEffect } from 'react';

export default function MultiSelect({ label, options, selected, onChange, placeholder = 'Select...', maxHeight = 240 }) {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen(o=>!o);
  const isSelected = (val) => selected.includes(val);

  function handleSelect(val){
    if(isSelected(val)) onChange(selected.filter(v=>v!==val));
    else onChange([...selected, val]);
  }

  useEffect(()=>{
    function onDoc(e){ if(!e.target.closest?.('[data-ms-root]')) setOpen(false); }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  },[]);

  return (
    <div className="w-full" data-ms-root>
      {label && <label className="block text-xs font-medium mb-1 text-gray-600 dark:text-gray-300">{label}</label>}
      <button type="button" onClick={toggle} className="input flex justify-between items-center text-left">
        <span className="truncate text-xs">{selected.length ? `${selected.length} selected` : placeholder}</span>
        <span className="text-gray-500">▾</span>
      </button>
      {open && (
        <div className="mt-1 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 shadow-lg p-2 space-y-1 overflow-y-auto" style={{ maxHeight }}>
          {options.map(o => (
            <button type="button" key={o.value} onClick={()=>handleSelect(o.value)} className={`w-full text-left px-2 py-1 rounded text-xs flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${isSelected(o.value) ? 'bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-200'}`}> 
              <span className={`w-3 h-3 inline-flex items-center justify-center border rounded ${isSelected(o.value)?'bg-indigo-600 border-indigo-600':'border-gray-400 dark:border-gray-500'}`}>{isSelected(o.value) && <span className="text-[10px] text-white">✔</span>}</span>
              {o.label}
            </button>
          ))}
          {!options.length && <div className="text-xs text-gray-500">No options</div>}
        </div>
      )}
    </div>
  );
}
