import React from 'react';
import { statusClr } from '../../utils';

const StatusBadge: React.FC<{ status?: string }> = ({ status }) => (
  <span className="badge" style={{ background: `${statusClr(status)}18`, color: statusClr(status) }}>
    {status || '—'}
  </span>
);

export default StatusBadge;
