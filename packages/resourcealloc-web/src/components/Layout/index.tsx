import React from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to:'/',            label:'Dashboard' },
  { to:'/allocations', label:'Allocations' },
  { to:'/capacity',    label:'Capacity' },
  { to:'/funding',     label:'Funding' },
  { to:'/projects',    label:'Projects' },
  { to:'/resources',   label:'Resources' },
  { to:'/rates',       label:'Rates' },
];

const Layout: React.FC<{children:React.ReactNode}> = ({children}) => (
  <div className="app-shell">
    <header className="topbar">
      <div className="topbar-left">
        <div className="dot"/>
        <span className="topbar-brand">Resource Allocation</span>
      </div>
      <nav className="topbar-nav">
        {links.map(l=>(
          <NavLink key={l.to} to={l.to} end={l.to==='/'} className={({isActive})=>`topbar-link${isActive?' active':''}`}>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </header>
    <main className="main-top">{children}</main>
  </div>
);

export default Layout;
