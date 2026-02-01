import { useState, useEffect } from 'react';
import Header from '../components/Header';
import FileUpload from '../components/FileUpload';
import BusinessList from '../components/BusinessList';
import ChatBot from '../components/ChatBot';
import Filters, { filterBusinesses } from '../components/Filters';
import { uploadCSV, researchBusiness } from '../services/api';
import { loadBusinesses, saveBusinesses } from '../services/storage';

function Home() {
  const [businesses, setBusinesses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    industry: '',
    revenueRange: 'Any',
    ageRange: 'Any',
  });
  const [isUploading, setIsUploading] = useState(false);
  const [researchProgress, setResearchProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    const saved = loadBusinesses();
    if (saved.length > 0) {
      setBusinesses(saved);
    }
  }, []);

  const handleFileUpload = async (file) => {
    setIsUploading(true);
    try {
      const result = await uploadCSV(file);
      const businessNames = result.businesses;

      // Get existing business names (normalized for comparison)
      const existingNames = new Set(
        businesses.map((b) => b.name?.toLowerCase().trim())
      );

      // Filter out duplicates
      const uniqueNames = businessNames.filter((name) => {
        const normalized = name.toLowerCase().trim();
        if (existingNames.has(normalized)) {
          console.log(`Skipping duplicate: ${name}`);
          return false;
        }
        existingNames.add(normalized);
        return true;
      });

      if (uniqueNames.length === 0) {
        alert('All businesses in this file already exist.');
        setIsUploading(false);
        return;
      }

      // Create placeholder entries
      const newBusinesses = uniqueNames.map((name, index) => ({
        id: `${Date.now()}-${index}`,
        name,
        loading: true
      }));

      setBusinesses((prev) => [...prev, ...newBusinesses]);
      setResearchProgress({ current: 0, total: uniqueNames.length });

      // Research each business
      for (let i = 0; i < newBusinesses.length; i++) {
        const business = newBusinesses[i];
        try {
          const research = await researchBusiness(business.name);
          const updatedBusiness = {
            ...research,
            id: business.id,
            loading: false
          };

          setBusinesses((prev) => {
            const updated = prev.map((b) =>
              b.id === business.id ? updatedBusiness : b
            );
            saveBusinesses(updated);
            return updated;
          });
        } catch (error) {
          console.error(`Failed to research ${business.name}:`, error);
          setBusinesses((prev) => {
            const updated = prev.map((b) =>
              b.id === business.id
                ? { ...b, loading: false, error: true }
                : b
            );
            saveBusinesses(updated);
            return updated;
          });
        }

        setResearchProgress({ current: i + 1, total: businessNames.length });
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload CSV file. Please try again.');
    } finally {
      setIsUploading(false);
      setResearchProgress({ current: 0, total: 0 });
    }
  };

  const handleRedoAll = async () => {
    const nonLoadingBusinesses = businesses.filter((b) => !b.loading);
    if (nonLoadingBusinesses.length === 0) return;

    setResearchProgress({ current: 0, total: nonLoadingBusinesses.length });

    // Set all to loading
    setBusinesses((prev) =>
      prev.map((b) => ({ ...b, loading: true }))
    );

    for (let i = 0; i < nonLoadingBusinesses.length; i++) {
      const business = nonLoadingBusinesses[i];
      try {
        const research = await researchBusiness(business.name);
        const updatedBusiness = {
          ...research,
          id: business.id,
          loading: false
        };

        setBusinesses((prev) => {
          const updated = prev.map((b) =>
            b.id === business.id ? updatedBusiness : b
          );
          saveBusinesses(updated);
          return updated;
        });
      } catch (error) {
        console.error(`Failed to re-research ${business.name}:`, error);
        setBusinesses((prev) => {
          const updated = prev.map((b) =>
            b.id === business.id ? { ...b, loading: false, error: true } : b
          );
          saveBusinesses(updated);
          return updated;
        });
      }

      setResearchProgress({ current: i + 1, total: nonLoadingBusinesses.length });
    }

    setResearchProgress({ current: 0, total: 0 });
  };

  const handleRedo = async (business) => {
    // Set business to loading state
    setBusinesses((prev) => {
      const updated = prev.map((b) =>
        b.id === business.id ? { ...b, loading: true } : b
      );
      return updated;
    });

    try {
      const research = await researchBusiness(business.name);
      const updatedBusiness = {
        ...research,
        id: business.id,
        loading: false
      };

      setBusinesses((prev) => {
        const updated = prev.map((b) =>
          b.id === business.id ? updatedBusiness : b
        );
        saveBusinesses(updated);
        return updated;
      });
    } catch (error) {
      console.error(`Failed to re-research ${business.name}:`, error);
      setBusinesses((prev) => {
        const updated = prev.map((b) =>
          b.id === business.id ? { ...b, loading: false, error: true } : b
        );
        saveBusinesses(updated);
        return updated;
      });
    }
  };

  const handleDelete = (business) => {
    if (window.confirm(`Delete "${business.name}"?`)) {
      setBusinesses((prev) => {
        const updated = prev.filter((b) => b.id !== business.id);
        saveBusinesses(updated);
        return updated;
      });
    }
  };

  const handleDeleteAll = () => {
    if (window.confirm(`Delete all ${businesses.length} businesses? This cannot be undone.`)) {
      setBusinesses([]);
      saveBusinesses([]);
    }
  };

  const handleFilter = (filter) => {
    if (!filter) return;

    // Handle different filter types from AI
    if (filter.type === 'search' && filter.value) {
      setSearchQuery(filter.value);
    } else if (filter.type === 'industry' && filter.value) {
      setFilters(prev => ({ ...prev, industry: filter.value }));
    } else if (filter.type === 'revenue' && filter.value) {
      setFilters(prev => ({ ...prev, revenueRange: filter.value }));
    } else if (filter.type === 'age' && filter.value) {
      setFilters(prev => ({ ...prev, ageRange: filter.value }));
    } else if (filter.type === 'clear') {
      setFilters({ industry: '', revenueRange: 'Any', ageRange: 'Any' });
      setSearchQuery('');
    } else if (filter.value) {
      // Fallback: use as search query
      setSearchQuery(filter.value);
    }
  };

  const handleAddBusinesses = async (names) => {
    // Get existing business names
    const existingNames = new Set(
      businesses.map((b) => b.name?.toLowerCase().trim())
    );

    // Filter out duplicates
    const uniqueNames = names.filter((name) => {
      const normalized = name.toLowerCase().trim();
      if (existingNames.has(normalized)) {
        return false;
      }
      existingNames.add(normalized);
      return true;
    });

    if (uniqueNames.length === 0) {
      return;
    }

    // Create placeholder entries
    const newBusinesses = uniqueNames.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name,
      loading: true
    }));

    setBusinesses((prev) => [...prev, ...newBusinesses]);
    setResearchProgress({ current: 0, total: uniqueNames.length });

    // Research each business
    for (let i = 0; i < newBusinesses.length; i++) {
      const business = newBusinesses[i];
      try {
        const research = await researchBusiness(business.name);
        const updatedBusiness = {
          ...research,
          id: business.id,
          loading: false
        };

        setBusinesses((prev) => {
          const updated = prev.map((b) =>
            b.id === business.id ? updatedBusiness : b
          );
          saveBusinesses(updated);
          return updated;
        });
      } catch (error) {
        console.error(`Failed to research ${business.name}:`, error);
        setBusinesses((prev) => {
          const updated = prev.map((b) =>
            b.id === business.id
              ? { ...b, loading: false, error: true }
              : b
          );
          saveBusinesses(updated);
          return updated;
        });
      }

      setResearchProgress({ current: i + 1, total: uniqueNames.length });
    }

    setResearchProgress({ current: 0, total: 0 });
  };

  const isResearching = researchProgress.total > 0;

  return (
    <>
      <Header />
      <main className="main-container">
        <div className="content-area">
          <div className="upload-row">
            <FileUpload onUpload={handleFileUpload} isLoading={isUploading} />
            {businesses.length > 0 && !isResearching && (
              <>
                <button className="redo-all-button" onClick={handleRedoAll}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 4v6h-6" />
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                  </svg>
                  Re-research All ({businesses.length})
                </button>
                <button className="delete-all-button" onClick={handleDeleteAll}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  Delete All
                </button>
              </>
            )}
          </div>

          {isResearching && (
            <div className="research-progress">
              <h4>Researching Businesses...</h4>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${(researchProgress.current / researchProgress.total) * 100}%`
                  }}
                />
              </div>
              <p className="progress-text">
                {researchProgress.current} of {researchProgress.total} completed
              </p>
            </div>
          )}

          {businesses.length > 0 && (
            <>
              <div className="search-filter-row">
                <div className="search-bar-container">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <input
                    type="text"
                    className="search-bar"
                    placeholder="Search businesses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Filters
                  businesses={businesses}
                  filters={filters}
                  onFiltersChange={setFilters}
                />
              </div>
              <div className="results-count">
                Showing {filterBusinesses(businesses, filters, searchQuery).length} of {businesses.length} businesses
              </div>
            </>
          )}

          {businesses.length === 0 ? (
            <div className="business-list-empty">
              <p>No businesses yet. Upload a CSV file to get started.</p>
            </div>
          ) : (
            <BusinessList
              businesses={filterBusinesses(businesses, filters, searchQuery)}
              onRedo={handleRedo}
              onDelete={handleDelete}
            />
          )}
        </div>
        <aside className="sidebar">
          <ChatBot businesses={businesses} onFilter={handleFilter} onAddBusinesses={handleAddBusinesses} />
        </aside>
      </main>
    </>
  );
}

export default Home;
