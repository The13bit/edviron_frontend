const colors = {
  success: 'bg-green-100 text-green-800 dark:bg-green-600/20 dark:text-green-300',
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-600/20 dark:text-yellow-300',
  failed: 'bg-red-100 text-red-800 dark:bg-red-600/20 dark:text-red-300',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-600/20 dark:text-blue-300'
};

export default function StatusBadge({ status }){
  if(!status) return null;
  const key = status.toLowerCase();
  return <span className={`badge capitalize ${colors[key] || 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'}`}>{status}</span>;
}
