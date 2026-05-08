import React from 'react';

interface Props { percent: number; height?: number; color: string; }

/** Horizontal progress/capacity bar */
const ProgressBar: React.FC<Props> = ({ percent, height = 6, color }) => (
  <div className="pbar" style={{ height }}>
    <div className="pbar-fill" style={{ width: `${Math.min(percent, 100)}%`, background: color }} />
  </div>
);

export default ProgressBar;
