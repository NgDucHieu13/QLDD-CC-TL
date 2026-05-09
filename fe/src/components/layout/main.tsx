import React from 'react';
import Header from '../ui/header';
import Sidebar from '../ui/sidebar';
import '../../App.css';

interface Props { children: React.ReactNode; }

const MainLayout: React.FC<Props> = ({ children }) => {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
};
export default MainLayout;