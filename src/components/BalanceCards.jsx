import React from 'react';
import './BalanceCards.css';

const BalanceCards = ({ balances, used }) => {
  const cards = [
    { title: 'Sick Leave', key: 'sick', color: '#ef4444' },
    { title: 'Casual Leave', key: 'casual', color: '#f59e0b' },
    { title: 'Earned Leave', key: 'earned', color: '#10b981' }
  ];

  return (
    <div className="balance-grid">
      {cards.map(card => (
        <div key={card.key} className="balance-card" style={{ '--card-accent': card.color }}>
          <div className="card-inner">
            <h3>{card.title}</h3>
            <div className="stats">
              <div className="stat">
                <span className="label">Available</span>
                <span className="value">{balances[card.key]}</span>
              </div>
              <div className="divider"></div>
              <div className="stat">
                <span className="label">Used</span>
                <span className="value">{used[card.key]}</span>
              </div>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${(used[card.key] / (balances[card.key] + used[card.key])) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BalanceCards;
