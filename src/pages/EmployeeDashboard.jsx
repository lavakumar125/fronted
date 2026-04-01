import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, XCircle, LogOut, Plus, User as UserIcon } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import BalanceCards from '../components/BalanceCards';
import LeaveCalendar from '../components/LeaveCalendar';
import NotificationBell from '../components/NotificationBell';
import { storageManager } from '../utils/storageManager';
import './EmployeeDashboard.css';

// Using storageManager instead of hardcoded MOCK_LEAVES

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    type: 'Sick Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));

  const fetchLeaves = () => {
    setLoading(true);
    try {
      const data = storageManager.getLeaves().filter(l => l.userId === currentUser.id);
      setLeaves(data);
      // Also refresh user data for balances
      const updatedUser = storageManager.getUserById(currentUser.id);
      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error('Failed to fetch data from storage:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser.id) {
      navigate('/');
      return;
    }
    storageManager.init();
    fetchLeaves();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    
    // VALIDATION: Balance Check
    const typeKey = formData.type.split(' ')[0].toLowerCase();
    const days = Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) + 1;
    
    if (days > currentUser.balances[typeKey]) {
      alert(`Insufficient Balance: You only have ${currentUser.balances[typeKey]} days of ${formData.type} left.`);
      return;
    }

    try {
      storageManager.applyLeave({
        ...formData,
        userId: currentUser.id,
        userName: currentUser.name
      });
      
      setShowApplyModal(false);
      fetchLeaves();
      setFormData({ type: 'Sick Leave', startDate: '', endDate: '', reason: '' });
      alert('Leave application submitted successfully!');
    } catch (err) {
      alert('Failed to submit application. Please try again.');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Approved': return <CheckCircle size={16} className="status-icon approved" />;
      case 'Pending': return <Clock size={16} className="status-icon pending" />;
      case 'Rejected': return <XCircle size={16} className="status-icon rejected" />;
      default: return null;
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-bg-accent"></div>
      <nav className="top-nav glass-panel">
        <div className="nav-brand">
          <div className="nav-logo"></div>
          <h1 className="nav-title">Leave Management System</h1>
        </div>
        <div className="nav-user">
          <NotificationBell userId={currentUser.id} />
          <div className="user-avatar-small">
            <img src={currentUser.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky"} alt="Avatar" />
          </div>
          <div className="user-info">
            <span className="user-name">{currentUser.name}</span>
            <span className="user-role">{currentUser.role}</span>
          </div>
          <button className="logout-btn" onClick={() => navigate('/')}>
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <header className="content-header">
          <div className="header-text">
            <h2>Employee Dashboard</h2>
            <p>Manage your leave requests and balances</p>
          </div>
          <button className="btn-primary apply-trigger" onClick={() => setShowApplyModal(true)}>
            <Plus size={20} /> Apply for Leave
          </button>
        </header>

        <div className="dashboard-main-grid">
          <div className="main-left-column">
            <BalanceCards balances={currentUser.balances} used={currentUser.used} />
            
            <GlassCard className="history-section">
              <div className="section-header">
                <div className="header-icon-group">
                  <Clock size={20} className="header-icon" />
                  <h3>Recent Request History</h3>
                </div>
              </div>
              <div className="history-table-wrapper">
                {loading ? (
                  <div className="loading-state">Loading records...</div>
                ) : leaves.length === 0 ? (
                  <div className="empty-state">No leave requests found.</div>
                ) : (
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Duration</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map(leave => (
                        <tr key={leave.id}>
                          <td className="type-cell"><strong>{leave.type}</strong></td>
                          <td className="date-cell">
                            <div className="date-range">
                              <span>{leave.startDate}</span>
                              <span className="arrow">→</span>
                              <span>{leave.endDate}</span>
                            </div>
                          </td>
                          <td>
                            <div className={`status-badge ${leave.status.toLowerCase()}`}>
                              {getStatusIcon(leave.status)}
                              {leave.status}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </GlassCard>
          </div>

          <div className="main-right-column">
            <LeaveCalendar approvedLeaves={leaves.filter(l => l.status === 'Approved')} />
          </div>
        </div>
      </div>

      {showApplyModal && (
        <div className="modal-overlay">
          <GlassCard className="modal-content" isFloating={false}>
            <div className="modal-header">
              <h2>New Leave Application</h2>
              <button className="close-btn" onClick={() => setShowApplyModal(false)}>×</button>
            </div>
            <form className="apply-form" onSubmit={handleApply}>
              <div className="input-group">
                <label>Leave Type</label>
                <select 
                  className="glass-input"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option>Sick Leave</option>
                  <option>Casual Leave</option>
                  <option>Earned Leave</option>
                  <option>Medical Leave</option>
                  <option>Personal Leave</option>
                  <option>Emergency Leave</option>
                  <option>Maternity / Paternity Leave</option>
                  <option>Bereavement Leave</option>
                  <option>Unpaid Leave</option>
                  <option>Compensatory Off</option>
                  <option>Study Leave</option>
                  <option>Sabbatical Leave</option>
                </select>
              </div>
              <div className="date-row">
                <div className="input-group">
                  <label>Start Date</label>
                  <input 
                    type="date" 
                    className="glass-input" 
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>End Date</label>
                  <input 
                    type="date" 
                    className="glass-input" 
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="input-group">
                <label>Reason</label>
                <textarea 
                  className="glass-input" 
                  rows="4" 
                  placeholder="Tell us why you need this leave..."
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                ></textarea>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowApplyModal(false)}>Discard</button>
                <button type="submit" className="btn-primary">Submit Application</button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
