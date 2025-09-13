export default function Pagination({ page, totalPages, onPage }){
  if(totalPages <= 1) return null;
  const prev = () => page>1 && onPage(page-1);
  const next = () => page<totalPages && onPage(page+1);
  return (
    <div className="flex items-center gap-2 text-sm mt-4">
      <button onClick={prev} disabled={page===1} className="btn btn-outline px-2 py-1">Prev</button>
      <div className="text-xs">Page {page} / {totalPages}</div>
      <button onClick={next} disabled={page===totalPages} className="btn btn-outline px-2 py-1">Next</button>
    </div>
  );
}
