import React, { useState } from 'react';
import Modal from '../common/Modal';
import type { ResourceDTO } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (resource: ResourceDTO) => void;
  initial?: ResourceDTO;
}

const emptyResource: ResourceDTO = {
  fullName: '', employeeId: '', email: '', roleTitle: '', department: '',
};

const ResourceModal: React.FC<Props> = ({ isOpen, onClose, onSave, initial }) => {
  const [form, setForm] = useState<ResourceDTO>(initial || emptyResource);

  const handleChange = (field: keyof ResourceDTO, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!form.fullName || !form.email || !form.roleTitle) return;
    onSave(form);
    setForm(emptyResource);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit Resource' : 'Add New Resource'}>
      <div style={{ display: 'grid', gap: 14 }}>
        <div>
          <label className="form-label">Full Name *</label>
          <input className="form-input" value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            placeholder="e.g. John Doe" />
        </div>
        <div className="grid-2">
          <div>
            <label className="form-label">Role Title *</label>
            <input className="form-input" value={form.roleTitle}
              onChange={(e) => handleChange('roleTitle', e.target.value)}
              placeholder="e.g. Senior Developer" />
          </div>
          <div>
            <label className="form-label">Email *</label>
            <input className="form-input" type="email" value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="e.g. john@company.com" />
          </div>
        </div>
        <div className="grid-2">
          <div>
            <label className="form-label">Employee ID</label>
            <input className="form-input" value={form.employeeId || ''}
              onChange={(e) => handleChange('employeeId', e.target.value)}
              placeholder="e.g. EMP-006" />
          </div>
          <div>
            <label className="form-label">Department</label>
            <input className="form-input" value={form.department || ''}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="e.g. Engineering" />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"
          style={{ opacity: (!form.fullName || !form.email || !form.roleTitle) ? 0.4 : 1 }}
          onClick={handleSubmit}>
          {initial ? 'Update' : 'Add'} Resource
        </button>
      </div>
    </Modal>
  );
};

export default ResourceModal;
