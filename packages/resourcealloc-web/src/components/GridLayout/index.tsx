import React from 'react';

type Props = { children: React.ReactNode; gap?: number; };

export const Grid2: React.FC<Props> = ({ children, gap=14 }) =>
  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap }}>{children}</div>;

export const Grid3: React.FC<Props> = ({ children, gap=14 }) =>
  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap }}>{children}</div>;

export const Grid4: React.FC<Props> = ({ children, gap=14 }) =>
  <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap }}>{children}</div>;
