import React from 'react';
import { MONTHS } from '../../types';
import { clamp } from '../../utils';

interface Props {
  values: number[];
  onChange: (index: number, value: number) => void;
  disabled?: boolean;
}

/** 12-column month fraction input grid (0.0 – 1.0) */
const MonthGrid: React.FC<Props> = ({ values, onChange, disabled }) => (
  <div className="month-grid">
    {MONTHS.map((m, i) => (
      <div key={m} className="month-cell">
        <div className="month-lbl">{m}</div>
        <input className="form-input mono" type="number" min="0" max="1" step="0.05"
          value={values[i] ?? 0} disabled={disabled}
          onChange={e => onChange(i, Math.round(clamp(parseFloat(e.target.value)||0, 0, 1)*100)/100)} />
      </div>
    ))}
  </div>
);

export default MonthGrid;
