import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { loadBusinesses, saveBusinesses } from '../services/storage';
import { researchBusiness } from '../services/api';

function BusinessDetail() {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const businesses = loadBusinesses();
    const found = businesses.find((b) => b.id === id);
    setBusiness(found);
  }, [id]);

  const handleRedo = async () => {
    if (!business || isLoading) return;

    setIsLoading(true);
    try {
      const research = await researchBusiness(business.name);
      const updatedBusiness = {
        ...research,
        id: business.id,
        loading: false
      };

      setBusiness(updatedBusiness);

      // Update in storage
      const businesses = loadBusinesses();
      const updated = businesses.map((b) =>
        b.id === business.id ? updatedBusiness : b
      );
      saveBusinesses(updated);
    } catch (error) {
      console.error(`Failed to re-research ${business.name}:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!business) {
    return (
      <div className="business-detail">
        <Link to="/" className="back-button">
          &larr; Back to Dashboard
        </Link>
        <div className="business-detail-card">
          <h1>Business Not Found</h1>
          <p>The business you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="business-detail">
      <Link to="/" className="back-button">
        &larr; Back to Dashboard
      </Link>

      <div className="business-detail-card">
        <div className="business-detail-header">
          <h1>{business.name}</h1>
          <button
            className="redo-button-large"
            onClick={handleRedo}
            disabled={isLoading}
            title="Re-research this business"
          >
            {isLoading ? (
              <div className="spinner-small" />
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 4v6h-6" />
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                </svg>
                Re-research
              </>
            )}
          </button>
        </div>
        {business.industry && business.industry !== 'Unknown' && (
          <span className="business-detail-industry">{business.industry}</span>
        )}

        <div className="business-detail-section">
          <h3>Description</h3>
          <p>{business.description || 'No description available.'}</p>
        </div>

        <div className="business-detail-grid">
          <div className="business-detail-section">
            <h3>Founded</h3>
            <p>{business.founded || 'Unknown'}</p>
          </div>

          <div className="business-detail-section">
            <h3>Years in Business</h3>
            <p>{business.yearsInBusiness || 'Unknown'}</p>
          </div>

          <div className="business-detail-section">
            <h3>Estimated Revenue</h3>
            <p>{business.estimatedRevenue || 'Unknown'}</p>
          </div>

          <div className="business-detail-section">
            <h3>Current Ownership</h3>
            <p>{business.currentOwnership || 'Unknown'}</p>
          </div>
        </div>

        {business.ownershipHistory && business.ownershipHistory !== 'Unknown' && (
          <div className="business-detail-section">
            <h3>Ownership History</h3>
            <p>{business.ownershipHistory}</p>
          </div>
        )}

        {business.contact && (
          <div className="contact-info">
            <h3>Contact Information</h3>
            {business.contact.website && (
              <p>
                <strong>Website:</strong>{' '}
                <a href={business.contact.website} target="_blank" rel="noopener noreferrer">
                  {business.contact.website}
                </a>
              </p>
            )}
            {business.contact.email && (
              <p>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${business.contact.email}`}>{business.contact.email}</a>
              </p>
            )}
            {business.contact.phone && (
              <p>
                <strong>Phone:</strong> {business.contact.phone}
              </p>
            )}
            {business.contact.address && (
              <p>
                <strong>Address:</strong> {business.contact.address}
              </p>
            )}
            {business.contact.linkedin && (
              <p>
                <strong>LinkedIn:</strong>{' '}
                <a href={business.contact.linkedin} target="_blank" rel="noopener noreferrer">
                  {business.contact.linkedin}
                </a>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default BusinessDetail;
