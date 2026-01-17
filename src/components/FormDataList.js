import React, { useState, useEffect } from 'react';
import './FormDataList.css';

const FormDataList = () => {
  const [formData, setFormData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  // Filter state - single search
  const [searchTerm, setSearchTerm] = useState('');
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  
  // Pagination states
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // API URL for fetching contact form data
  const API_URL = process.env.REACT_APP_API_URL || 'http://165.99.53.14:3001/api/contact';

  // Helper function to fetch form data
  const fetchFormData = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      
      // Build URL with query parameters
      const url = new URL(API_URL);
      
      // Add search filter (by name or phone)
      if (searchTerm) {
        url.searchParams.append('namn', searchTerm);
        url.searchParams.append('telefon', searchTerm);
      }
      
      // Add pagination
      url.searchParams.append('page', page.toString());
      url.searchParams.append('limit', limit.toString());
      
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      // Extract data array from response (response has {success, data, pagination, count})
      const dataArray = result.data || (Array.isArray(result) ? result : [result]);
      setFormData(dataArray);
      
      // Update pagination info if available
      if (result.pagination) {
        setPagination(result.pagination);
      }
      
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch form data');
      console.error('Error fetching form data:', err);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchFormData();
  }, [page, limit, searchTerm]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading form data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <p className="error-hint">
            Please configure the API URL by creating a <code>.env</code> file with:
            <br />
            <code>REACT_APP_API_URL=your-api-url-here</code>
          </p>
        </div>
      </div>
    );
  }

  if (formData.length === 0) {
    return (
      <div className="empty-container">
        <p>No form data available.</p>
      </div>
    );
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('sv-SE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  const handleSearchChange = (value) => {
    setLocalSearchTerm(value);
  };

  const handleSearch = () => {
    setSearchTerm(localSearchTerm);
    setPage(1); // Reset to first page when searching
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value));
    setPage(1); // Reset to first page when changing limit
  };

  const clearSearch = () => {
    setLocalSearchTerm('');
    setSearchTerm('');
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    try {
      const deleteUrl = `${API_URL}/${id}`;
      const response = await fetch(deleteUrl, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete: ${response.status}`);
      }

      // Refresh the data after successful deletion (without showing loading spinner)
      await fetchFormData(false);
    } catch (err) {
      alert(`Error deleting contact: ${err.message}`);
      console.error('Error deleting contact:', err);
    }
  };

  // Calculate serial number based on current page
  const getSerialNumber = (index) => {
    return (page - 1) * limit + index + 1;
  };

  return (
    <div className="form-data-container">
      <div className="table-header">
        <div className="header-left">
          <div className="filter-group">
            <input 
              type="text" 
              placeholder="Search by Namn" 
              className="search-input"
              value={localSearchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="search-btn" onClick={handleSearch}>
              Search
            </button>
            {searchTerm && (
              <button className="clear-filter-btn" onClick={clearSearch}>
                Clear
              </button>
            )}
          </div>
        </div>
        <div className="header-right">
          <button className="action-btn download-btn">Download All</button>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Namn</th>
              <th>Företag</th>
              <th>E-post</th>
              <th>Telefon</th>
              <th>Intresseområde</th>
              <th>Föredragen tid</th>
              <th>Skapad</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {formData.map((item, index) => (
              <tr key={item._id || index}>
                <td>{getSerialNumber(index)}</td>
                <td>{item.namn || 'N/A'}</td>
                <td>{item.företag || 'N/A'}</td>
                <td>
                  {item.epost ? (
                    <a href={`mailto:${item.epost}`} className="email-link">{item.epost}</a>
                  ) : 'N/A'}
                </td>
                <td>
                  {item.telefon ? (
                    <a href={`tel:${item.telefon}`} className="phone-link">{item.telefon}</a>
                  ) : 'N/A'}
                </td>
                <td>{item.intresseområde || 'N/A'}</td>
                <td>{item.föredragenTidFörMöte || 'N/A'}</td>
                <td>{formatDate(item.createdAt)}</td>
                <td>
                  <span className="status-badge active">Active</span>
                </td>
                <td>
                  <div className="action-icons">
                    <button 
                      className="icon-btn delete-btn" 
                      title="Delete"
                      onClick={() => handleDelete(item._id)}
                    >
                      🗑️
                    </button>
                    <button className="icon-btn more-btn" title="More options">
                      ⋮
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="pagination-container">
        <div className="pagination-info">
          <span>Showing {formData.length} of {pagination.totalItems} entries</span>
          <select 
            value={limit} 
            onChange={handleLimitChange}
            className="limit-select"
          >
            <option value="10">10 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
            <option value="100">100 per page</option>
          </select>
        </div>
        <div className="pagination-controls">
          <button 
            className="pagination-btn"
            onClick={() => handlePageChange(page - 1)}
            disabled={!pagination.hasPrevPage || page === 1}
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button 
            className="pagination-btn"
            onClick={() => handlePageChange(page + 1)}
            disabled={!pagination.hasNextPage || page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormDataList;
