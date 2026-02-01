import BusinessCard from './BusinessCard';

function BusinessList({ businesses, onRedo, onDelete }) {
  if (businesses.length === 0) {
    return (
      <div className="business-list-empty">
        <p>No businesses match your filters. Try adjusting your criteria.</p>
      </div>
    );
  }

  return (
    <div className="business-list">
      {businesses.map((business) => (
        <BusinessCard key={business.id} business={business} onRedo={onRedo} onDelete={onDelete} />
      ))}
    </div>
  );
}

export default BusinessList;
