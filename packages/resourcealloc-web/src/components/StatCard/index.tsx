import React from 'react';

interface Props {
  label: string;
  value: string | number;
  color?: string;
  onClick?: () => void;
}

/** Clickable stat display card for dashboards */
const StatCard: React.FC<Props> = ({ label, value, color = 'var(--accent-light)', onClick }) => (
  <div className={`stat-card${onClick ? ' clickable' : ''}`} onClick={onClick}>
    <div className="stat-label">{label}</div>
    <div className="stat-value" style={{ color }}>{value}</div>
  </div>
);

export default StatCard;
