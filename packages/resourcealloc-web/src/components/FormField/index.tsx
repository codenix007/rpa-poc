import React from 'react';

interface FieldProps { label: string; required?: boolean; children: React.ReactNode; }

/** Form label + children wrapper */
export const FormField: React.FC<FieldProps> = ({ label, required, children }) => (
  <div className="ff">
    <label className="ff-label">{label}{required && ' *'}</label>
    {children}
  </div>
);

interface ReadonlyProps { label: string; value: string; }

/** Read-only display field (grayed out) */
export const ReadonlyField: React.FC<ReadonlyProps> = ({ label, value }) => (
  <FormField label={label}>
    <input className="form-input readonly" value={value} readOnly tabIndex={-1} />
  </FormField>
);
