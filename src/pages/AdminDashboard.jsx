import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, FileText, CheckCircle, XCircle, LogOut, TrendingUp, AlertCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import AnalyticsCharts from '../components/AnalyticsCharts';
import { storageManager } from '../utils/storageManager';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectionData, setRejectionData] = useState({ id: null, comment: '' });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchAllRequests = () => {
    setLoading(true);
    try {
      const data = storageManager.getLeaves();
      setRequests(data);
    } catch (err) {
      console.error('Failed to fetch requests from storage:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user.id || user.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    storageManager.init();
    fetchAllRequests();
  }, []);

  const handleAction = (id, status) => {
    if (status === 'Rejected' && !rejectionData.comment && rejectionData.id !== id) {
      setRejectionData({ id, comment: '' });
      return;
    }

    try {
      storageManager.updateLeaveStatus(id, status, rejectionData.comment);
      fetchAllRequests();
      setRejectionData({ id: null, comment: '' });
      alert(`Request has been ${status.toLowerCase()}!`);
    } catch (err) {
      alert('Failed to update request.');
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-bg-accent"></div>
      <nav className="top-nav glass-panel">
        <div className="nav-brand">
          <div className="nav-logo"></div>
          <h1 className="nav-title">Leave Management System</h1>
        </div>
        <div className="nav-user">
          <div className="user-info">
            <span className="user-name">Admin Portal</span>
            <span className="user-role">{user.name}</span>
          </div>
          <button className="logout-btn" onClick={() => navigate('/')}>
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="admin-content">
        <header className="content-header">
          <div className="header-text">
            <h2>Administrative Dashboard</h2>
            <p>Review and manage employee leave applications</p>
          </div>
        </header>

        <AnalyticsCharts leaves={requests} />

        <div className="admin-stats-row">
          <GlassCard className="admin-stat-card">
            <Users size={24} className="stat-icon users" />
            <div className="stat-details">
              <span className="stat-label">Total Employees</span>
              <span className="stat-value">124</span>
            </div>
          </GlassCard>
          <GlassCard className="admin-stat-card">
            <TrendingUp size={24} className="stat-icon pending" />
            <div className="stat-details">
              <span className="stat-label">Total Requests</span>
              <span className="stat-value">{requests.length}</span>
            </div>
          </GlassCard>
          <GlassCard className="admin-stat-card">
            <CheckCircle size={24} className="stat-icon approved" />
            <div className="stat-details">
              <span className="stat-label">Total Approved</span>
              <span className="stat-value">{requests.filter(r => r.status === 'Approved').length}</span>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="requests-section">
          <div className="section-header">
            <h3>Recent Leave Applications</h3>
          </div>
          <div className="table-container">
            {loading ? (
              <div className="loading-state">Syncing records...</div>
            ) : requests.length === 0 ? (
              <div className="empty-state">System clear. No pending requests.</div>
            ) : (
              <table className="premium-admin-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => (
                    <tr key={req.id}>
                      <td className="emp-cell">
                        <div className="emp-avatar">{req.userName.charAt(0)}</div>
                        <strong>{req.userName}</strong>
                      </td>
                      <td>{req.type}</td>
                      <td className="date-cell">
                        <span className="date-text">{req.startDate}</span>
                        <span className="arrow">→</span>
                        <span className="date-text">{req.endDate}</span>
                      </td>
                      <td>
                        <div className={`status-badge ${req.status.toLowerCase()}`}>
                          {req.status}
                        </div>
                      </td>
                      <td className="actions-cell">
                        {rejectionData.id === req.id ? (
                          <div className="rejection-flow">
                            <input 
                              type="text" 
                              className="comment-input" 
                              placeholder="Reason for rejection..."
                              value={rejectionData.comment}
                              onChange={(e) => setRejectionData({ ...rejectionData, comment: e.target.value })}
                              autoFocus
                            />
                            <div className="rejection-btns">
                              <button className="confirm-reject" onClick={() => handleAction(req.id, 'Rejected')}>Confirm</button>
                              <button className="cancel-reject" onClick={() => setRejectionData({ id: null, comment: '' })}>Cancel</button>
                            </div>
                          </div>
                        ) : req.status === 'Pending' ? (
                          <div className="btn-group">
                            <button 
                              className="btn-approve"
                              onClick={() => handleAction(req.id, 'Approved')}
                              title="Approve Request"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button 
                              className="btn-reject"
                              onClick={() => setRejectionData({ id: req.id, comment: '' })}
                              title="Reject Request"
                            >
                              <XCircle size={18} />
                            </button>
                          </div>
                        ) : (
                          <div className="status-processed">
                            <span className="processed-label">Processed</span>
                            {req.adminComment && (
                              <div className="comment-tooltip">
                                <AlertCircle size={14} />
                                <span className="tooltip-text">{req.adminComment}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default AdminDashboard;
