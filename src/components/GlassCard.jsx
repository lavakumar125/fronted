import React from 'react';
import './GlassCard.css';

const GlassCard = ({ children, className = '', isFloating = false, floatingSpeed = 'normal' }) => {
  let floatingClass = '';
  if (isFloating) {
    floatingClass = floatingSpeed === 'slow' ? 'floating-element-slow' : 'floating-element';
  }

  return (
    <div className={`glass-panel glass-card-wrapper ${floatingClass} ${className}`}>
      {children}
    </div>
  );
};

export default GlassCard;
