import { useNavigate } from 'react-router-dom';

function BusinessCard({ business, onRedo, onDelete }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (!business.loading) {
      navigate(`/business/${business.id}`);
    }
  };

  const handleRedo = (e) => {
    e.stopPropagation();
    if (onRedo && !business.loading) {
      onRedo(business);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete && !business.loading) {
      onDelete(business);
    }
  };

  if (business.loading) {
    return (
      <div className="business-card business-card-loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="business-card" onClick={handleClick}>
      <div className="card-actions">
        <button className="card-action-button" onClick={handleRedo} title="Re-research">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 4v6h-6" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
        </button>
        <button className="card-action-button delete" onClick={handleDelete} title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
      <h3>{business.name}</h3>
      {business.industry && business.industry !== 'Unknown' && (
        <span className="business-card-industry">{business.industry}</span>
      )}
      {business.description && (
        <p className="business-card-description">{business.description}</p>
      )}
      {business.estimatedRevenue && business.estimatedRevenue !== 'Unknown' && (
        <p className="business-card-revenue">{business.estimatedRevenue}</p>
      )}
    </div>
  );
}

export default BusinessCard;
