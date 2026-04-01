import React from 'react';
import './AnalyticsCharts.css';

const AnalyticsCharts = ({ leaves }) => {
  // 1. Data Processing for Leave Types
  const typeCounts = leaves.reduce((acc, leave) => {
    acc[leave.type] = (acc[leave.type] || 0) + 1;
    return acc;
  }, {});

  const total = leaves.length || 1;
  const types = Object.entries(typeCounts).map(([label, count]) => ({
    label,
    count,
    percentage: (count / total) * 100
  }));

  // 2. Data Processing for Monthly Trends (Simplified)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const monthlyData = monthNames.map(month => ({
    month,
    requests: Math.floor(Math.random() * 20) + 5 // Demo data for trends
  }));

  const maxRequests = Math.max(...monthlyData.map(d => d.requests));

  return (
    <div className="analytics-container">
      <div className="analytics-card glass-card">
        <h3>Leave Distribution</h3>
        <div className="pie-section">
          <div className="pie-chart-wrapper">
            <svg viewBox="0 0 100 100" className="pie-chart">
              {types.map((type, i) => {
                let offset = 0;
                for (let j = 0; j < i; j++) offset += types[j].percentage;
                return (
                  <circle
                    key={type.label}
                    cx="50" cy="50" r="40"
                    fill="transparent"
                    stroke={i % 3 === 0 ? '#8b5cf6' : i % 3 === 1 ? '#38bdf8' : '#ec4899'}
                    strokeWidth="15"
                    strokeDasharray={`${type.percentage} 100`}
                    strokeDashoffset={-offset}
                    className="pie-segment"
                  />
                );
              })}
            </svg>
          </div>
          <div className="pie-legend">
            {types.map((type, i) => (
              <div key={type.label} className="legend-item">
                <span className="dot" style={{ backgroundColor: i % 3 === 0 ? '#8b5cf6' : i % 3 === 1 ? '#38bdf8' : '#ec4899' }}></span>
                <span className="label text-secondary">{type.label}</span>
                <span className="val">{type.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="analytics-card glass-card">
        <h3>Monthly Trends</h3>
        <div className="bar-chart">
          {monthlyData.map(data => (
            <div key={data.month} className="bar-wrapper">
              <div 
                className="bar" 
                style={{ height: `${(data.requests / maxRequests) * 100}%` }}
              >
                <span className="bar-val">{data.requests}</span>
              </div>
              <span className="bar-label">{data.month}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
