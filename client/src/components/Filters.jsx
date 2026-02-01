import { useState, useEffect } from 'react';

function Filters({ businesses, filters, onFiltersChange }) {
  const [isOpen, setIsOpen] = useState(false);

  // Extract unique industries
  const industries = [...new Set(
    businesses
      .map(b => b.industry)
      .filter(i => i && i !== 'Unknown' && i !== 'Research pending')
  )].sort();

  // Revenue ranges for filtering
  const revenueRanges = [
    { label: 'Any', min: 0, max: Infinity },
    { label: 'Under $100K', min: 0, max: 100000 },
    { label: '$100K - $500K', min: 100000, max: 500000 },
    { label: '$500K - $1M', min: 500000, max: 1000000 },
    { label: '$1M - $5M', min: 1000000, max: 5000000 },
    { label: '$5M - $10M', min: 5000000, max: 10000000 },
    { label: 'Over $10M', min: 10000000, max: Infinity },
  ];

  // Years in business ranges
  const ageRanges = [
    { label: 'Any', min: 0, max: Infinity },
    { label: 'Under 5 years', min: 0, max: 5 },
    { label: '5-10 years', min: 5, max: 10 },
    { label: '10-25 years', min: 10, max: 25 },
    { label: '25-50 years', min: 25, max: 50 },
    { label: 'Over 50 years', min: 50, max: Infinity },
  ];

  const handleChange = (key, value) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      industry: '',
      revenueRange: 'Any',
      ageRange: 'Any',
    });
  };

  const hasActiveFilters = filters.industry || filters.revenueRange !== 'Any' || filters.ageRange !== 'Any';

  return (
    <div className="filters-container">
      <button className="filters-toggle" onClick={() => setIsOpen(!isOpen)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        Filters
        {hasActiveFilters && <span className="filter-badge">Active</span>}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ marginLeft: 'auto', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Industry</label>
            <select
              value={filters.industry || ''}
              onChange={(e) => handleChange('industry', e.target.value)}
            >
              <option value="">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Estimated Revenue</label>
            <select
              value={filters.revenueRange || 'Any'}
              onChange={(e) => handleChange('revenueRange', e.target.value)}
            >
              {revenueRanges.map((range) => (
                <option key={range.label} value={range.label}>{range.label}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Years in Business</label>
            <select
              value={filters.ageRange || 'Any'}
              onChange={(e) => handleChange('ageRange', e.target.value)}
            >
              {ageRanges.map((range) => (
                <option key={range.label} value={range.label}>{range.label}</option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button className="clear-filters-button" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Helper to parse revenue strings into numbers
export function parseRevenue(revenueStr) {
  if (!revenueStr || revenueStr === 'Unknown' || revenueStr === 'Research pending') {
    return null;
  }

  // Extract first number found (handles ranges like "$1M - $5M")
  const match = revenueStr.match(/\$?([\d.]+)\s*(k|m|b|thousand|million|billion)?/i);
  if (!match) return null;

  let value = parseFloat(match[1]);
  const unit = (match[2] || '').toLowerCase();

  if (unit === 'k' || unit === 'thousand') value *= 1000;
  else if (unit === 'm' || unit === 'million') value *= 1000000;
  else if (unit === 'b' || unit === 'billion') value *= 1000000000;

  return value;
}

// Filter businesses based on criteria
export function filterBusinesses(businesses, filters, searchQuery) {
  const revenueRanges = {
    'Any': { min: 0, max: Infinity },
    'Under $100K': { min: 0, max: 100000 },
    '$100K - $500K': { min: 100000, max: 500000 },
    '$500K - $1M': { min: 500000, max: 1000000 },
    '$1M - $5M': { min: 1000000, max: 5000000 },
    '$5M - $10M': { min: 5000000, max: 10000000 },
    'Over $10M': { min: 10000000, max: Infinity },
  };

  const ageRanges = {
    'Any': { min: 0, max: Infinity },
    'Under 5 years': { min: 0, max: 5 },
    '5-10 years': { min: 5, max: 10 },
    '10-25 years': { min: 10, max: 25 },
    '25-50 years': { min: 25, max: 50 },
    'Over 50 years': { min: 50, max: Infinity },
  };

  return businesses.filter((business) => {
    // Search query filter - search across all fields
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const searchableFields = [
        business.name,
        business.industry,
        business.description,
        business.currentOwnership,
        business.ownershipHistory,
        business.founded,
        business.estimatedRevenue,
        business.contact?.address,
        business.contact?.website,
        business.contact?.email,
      ];
      const matchesSearch = searchableFields.some(
        field => field && field.toLowerCase().includes(query)
      );
      if (!matchesSearch) return false;
    }

    // Industry filter
    if (filters.industry && business.industry !== filters.industry) {
      return false;
    }

    // Revenue filter
    if (filters.revenueRange && filters.revenueRange !== 'Any') {
      const range = revenueRanges[filters.revenueRange];
      const revenue = parseRevenue(business.estimatedRevenue);
      if (revenue !== null && (revenue < range.min || revenue >= range.max)) {
        return false;
      }
    }

    // Age filter
    if (filters.ageRange && filters.ageRange !== 'Any') {
      const range = ageRanges[filters.ageRange];
      const years = business.yearsInBusiness;
      if (years !== null && years !== undefined && (years < range.min || years >= range.max)) {
        return false;
      }
    }

    return true;
  });
}

export default Filters;
