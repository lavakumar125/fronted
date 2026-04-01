import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { storageManager } from '../utils/storageManager';
import './NotificationBell.css';

const NotificationBell = ({ userId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchNotifications = () => {
      setNotifications(storageManager.getNotifications(userId));
    };
    fetchNotifications();
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      storageManager.markAllAsRead(userId);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle className="notif-icon success" size={18} />;
      case 'error': return <AlertTriangle className="notif-icon error" size={18} />;
      default: return <Clock className="notif-icon info" size={18} />;
    }
  };

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      <button className={`bell-btn ${unreadCount > 0 ? 'has-unread' : ''}`} onClick={handleToggle}>
        <Bell size={24} />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="notification-dropdown glass-card">
          <div className="notif-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && <span className="unread-dot"></span>}
          </div>
          <div className="notif-list">
            {notifications.length > 0 ? (
              notifications.map(notif => (
                <div key={notif.id} className={`notif-item ${notif.read ? 'read' : 'unread'}`}>
                  {getIcon(notif.type)}
                  <div className="notif-content">
                    <p className="notif-message">{notif.message}</p>
                    <span className="notif-time">{notif.time}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="notif-empty">
                <Bell size={40} className="empty-icon" />
                <p>No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
