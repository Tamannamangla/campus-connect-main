export default function StatCard({ label, value, active = false, onClick }) {
  if (onClick) {
    return (
      <button
        type='button'
        onClick={onClick}
        className={`stat stat-button ${active ? 'active' : ''}`}
      >
        <span className='stat-value'>{value}</span>
        <span className='stat-label'>{label}</span>
      </button>
    );
  }

  return (
    <div className='stat'>
      <span className='stat-value'>{value}</span>
      <span className='stat-label'>{label}</span>
    </div>
  );
}
