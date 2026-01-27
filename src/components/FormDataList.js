import React, { useState, useEffect } from 'react';
import './FormDataList.css';

const FormDataList = ({ token }) => {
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

  const [searchTerm, setSearchTerm] = useState('');
  const [localSearchTerm, setLocalSearchTerm] = useState('');

  const API_URL =
    process.env.REACT_APP_API_URL || 'http://165.99.53.14:3001/api/contact';

  const fetchFormData = async () => {
    try {
      setLoading(true);

      const url = new URL(API_URL);

      if (searchTerm) {
        url.searchParams.append('namn', searchTerm);
        url.searchParams.append('telefon', searchTerm);
      }

      url.searchParams.append('page', pagination.currentPage);
      url.searchParams.append('limit', pagination.itemsPerPage);

      const response = await fetch(url.toString(), {
        headers: token ? { 'x-auth-token': token } : undefined
      });
      if (!response.ok) throw new Error('Failed to fetch data');

      const result = await response.json();
      setFormData(result.data || []);
      setPagination(result.pagination);

      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFormData();
  }, [pagination.currentPage, pagination.itemsPerPage, searchTerm, token]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('sv-SE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSerialNumber = (index) =>
    (pagination.currentPage - 1) * pagination.itemsPerPage + index + 1;

  const handleSearch = () => {
    setSearchTerm(localSearchTerm);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handleLimitChange = (e) => {
    setPagination((prev) => ({
      ...prev,
      itemsPerPage: Number(e.target.value),
      currentPage: 1
    }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact?')) return;

    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: token ? { 'x-auth-token': token } : undefined
    });
    fetchFormData();
  };

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="form-data-container">
      {/* 🔍 Search */}
      <div className="table-header">
        <input
          type="text"
          placeholder="Search by Namn / Telefon"
          value={localSearchTerm}
          onChange={(e) => setLocalSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="search-input"
        />
        <button onClick={handleSearch} className="search-btn">
          Search
        </button>
      </div>

      {/* 📋 Table */}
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
              <th>Meddelande</th>
              <th>Skapad</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {formData.map((item, index) => (
              <tr key={item._id}>
                <td>{getSerialNumber(index)}</td>
                <td>{item.namn}</td>
                <td>{item.företag || 'N/A'}</td>
                <td>{item.epost || 'N/A'}</td>
                <td>{item.telefon || 'N/A'}</td>
                <td>{item.intresseområde || 'N/A'}</td>
                <td>{item.föredragenTidFörMöte || 'N/A'}</td>

                <td className="message-cell" title={item.meddelande}>
                  {item.meddelande
                    ? item.meddelande.slice(0, 40) +
                      (item.meddelande.length > 40 ? '...' : '')
                    : 'N/A'}
                </td>

                <td>{formatDate(item.createdAt)}</td>
                <td>
                  <span className="status-badge active">Active</span>
                </td>
                <td>
                  <button
                    className="icon-btn delete-btn"
                    onClick={() => handleDelete(item._id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📄 Pagination */}
      <div className="pagination-container">
        <div className="pagination-info">
          Showing {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}–
          {Math.min(
            pagination.currentPage * pagination.itemsPerPage,
            pagination.totalItems
          )}{' '}
          of {pagination.totalItems}
        </div>

        <div className="pagination-controls">
          <button
            disabled={!pagination.hasPrevPage}
            onClick={() => handlePageChange(pagination.currentPage - 1)}
          >
            Prev
          </button>

          {[...Array(pagination.totalPages)].map((_, i) => (
            <button
              key={i}
              className={
                pagination.currentPage === i + 1 ? 'active-page' : ''
              }
              onClick={() => handlePageChange(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          <button
            disabled={!pagination.hasNextPage}
            onClick={() => handlePageChange(pagination.currentPage + 1)}
          >
            Next
          </button>
        </div>

        <select
          value={pagination.itemsPerPage}
          onChange={handleLimitChange}
          className="limit-select"
        >
          <option value="10">10 / page</option>
          <option value="25">25 / page</option>
          <option value="50">50 / page</option>
          <option value="100">100 / page</option>
        </select>
      </div>
    </div>
  );
};

export default FormDataList;
