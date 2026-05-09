import React from 'react';
import MainLayout from '../components/layout/main';
import '../css/Dashboard.css';

const ComingSoonPage: React.FC = () => {
  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card" style={{ textAlign: 'center' }}>
          <h2>Coming Soon</h2>
          <p style={{ color: '#64748b', marginTop: 12 }}>
            Tính năng này đang được phát triển.
          </p>
        </div>
      </div>
    </MainLayout>
  );
};

export default ComingSoonPage;
