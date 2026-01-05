// src/pages/admin/AdminTickets.jsx - SKELETON
import React from 'react';
import AdminLayout from '../../components/Admin/AdminLayout';

const AdminTickets = () => {
  return (
    <AdminLayout>
      <section style={{ padding: '2rem 2rem 4rem' }}>
        <div className="container">
          <div className="page-header" style={{ marginBottom: '2rem' }}>
            <h1><i className="fas fa-ticket-alt"></i> Support Tickets</h1>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Review and respond to user support tickets</p>
          </div>

          <div className="card">
            <h3><i className="fas fa-database"></i> Backend Integration Required</h3>
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <i className="fas fa-code-branch" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
              <p style={{ color: 'var(--text-secondary)' }}>
                Support ticket system will be available after backend implementation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
};

export default AdminTickets;