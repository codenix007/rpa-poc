import React from 'react';

interface Props { onCancel:()=>void; onSubmit:()=>void; label?:string; disabled?:boolean; saving?:boolean; }

const FormActions: React.FC<Props> = ({ onCancel, onSubmit, label='Save', disabled, saving }) => (
  <div className="form-actions">
    <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
    <button className="btn btn-primary" disabled={disabled||saving} style={{opacity:disabled?.4:1}} onClick={onSubmit}>
      {saving ? 'Saving...' : label}
    </button>
  </div>
);

export default FormActions;
