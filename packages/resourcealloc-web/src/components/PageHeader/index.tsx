import React from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  title: string;
  subtitle?: string;
  backTo?: string;
  children?: React.ReactNode;
}

/** Standard page header with optional back button and right-side action slot */
const PageHeader: React.FC<Props> = ({ title, subtitle, backTo, children }) => {
  const nav = useNavigate();
  return (
    <header className="pg-header">
      <div className="pg-header-left">
        {backTo && <button className="btn-icon" onClick={() => nav(backTo)} aria-label="Back">←</button>}
        <div>
          <h1 className="pg-title">{title}</h1>
          {subtitle && <p className="pg-sub">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="pg-header-right">{children}</div>}
    </header>
  );
};

export default PageHeader;
