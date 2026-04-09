import React, { useState } from 'react';
import Modal from '../common/Modal';
import type { ProjectDTO } from '../../types';
import { PROJECT_STATUSES } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: ProjectDTO) => void;
  initial?: ProjectDTO;
}

const emptyProject: ProjectDTO = {
  projectName: '', projectCode: '', sltName: '', department: '',
  status: 'ACTIVE', startDate: '', endDate: '', description: '',
};

const ProjectModal: React.FC<Props> = ({ isOpen, onClose, onSave, initial }) => {
  const [form, setForm] = useState<ProjectDTO>(initial || emptyProject);

  const handleChange = (field: keyof ProjectDTO, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!form.projectName || !form.projectCode || !form.sltName) return;
    onSave(form);
    setForm(emptyProject);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit Project' : 'Add New Project'}>
      <div style={{ display: 'grid', gap: 14 }}>
        <div>
          <label className="form-label">Project Name *</label>
          <input className="form-input" value={form.projectName}
            onChange={(e) => handleChange('projectName', e.target.value)}
            placeholder="e.g. Project Phoenix" />
        </div>
        <div className="grid-2">
          <div>
            <label className="form-label">Project Code *</label>
            <input className="form-input" value={form.projectCode}
              onChange={(e) => handleChange('projectCode', e.target.value)}
              placeholder="e.g. PRJ-PHOENIX" />
          </div>
          <div>
            <label className="form-label">SLT / Lead *</label>
            <input className="form-input" value={form.sltName}
              onChange={(e) => handleChange('sltName', e.target.value)}
              placeholder="e.g. Jane Smith" />
          </div>
        </div>
        <div className="grid-2">
          <div>
            <label className="form-label">Department</label>
            <input className="form-input" value={form.department || ''}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="e.g. Engineering" />
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div>
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={form.startDate || ''}
              onChange={(e) => handleChange('startDate', e.target.value)} />
          </div>
          <div>
            <label className="form-label">End Date</label>
            <input className="form-input" type="date" value={form.endDate || ''}
              onChange={(e) => handleChange('endDate', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="form-label">Description</label>
          <input className="form-input" value={form.description || ''}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Brief project description" />
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"
          style={{ opacity: (!form.projectName || !form.projectCode || !form.sltName) ? 0.4 : 1 }}
          onClick={handleSubmit}>
          {initial ? 'Update' : 'Add'} Project
        </button>
      </div>
    </Modal>
  );
};

export default ProjectModal;
