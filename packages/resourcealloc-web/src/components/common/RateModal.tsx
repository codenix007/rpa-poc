import React, { useState } from 'react';
import Modal from '../common/Modal';
import type { HourlyRateDTO } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rate: HourlyRateDTO) => void;
  existingRates: HourlyRateDTO[];
}

const RateModal: React.FC<Props> = ({ isOpen, onClose, onSave, existingRates }) => {
  const [rateValue, setRateValue] = useState('');
  const [rateLabel, setRateLabel] = useState('');

  const handleSubmit = () => {
    const val = parseFloat(rateValue);
    if (!val || val <= 0) return;
    onSave({ rateValue: val, rateLabel: rateLabel || undefined });
    setRateValue('');
    setRateLabel('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Custom Hourly Rate">
      <div style={{ display: 'grid', gap: 14 }}>
        <div>
          <label className="form-label">Hourly Rate ($) *</label>
          <input className="form-input" type="number" min="1" step="0.01"
            value={rateValue} onChange={(e) => setRateValue(e.target.value)}
            placeholder="e.g. 130" />
        </div>
        <div>
          <label className="form-label">Label (optional)</label>
          <input className="form-input" value={rateLabel}
            onChange={(e) => setRateLabel(e.target.value)}
            placeholder="e.g. Architect" />
        </div>
        <div className="fs-12 text-muted">
          Current rates: {existingRates.map((r) => `$${r.rateValue}`).join(', ')}
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Add Rate</button>
      </div>
    </Modal>
  );
};

export default RateModal;
