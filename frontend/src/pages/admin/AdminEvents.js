// src/pages/admin/AdminEvents.jsx - SKELETON
import React from 'react';
import AdminLayout from '../../components/Admin/AdminLayout';

const AdminEvents = () => {
  return (
    <AdminLayout>
      <section style={{ padding: '2rem 2rem 4rem' }}>
        <div className="container">
          <div className="page-header" style={{ marginBottom: '2rem' }}>
            <h1><i className="fas fa-calendar-alt"></i> Events Management</h1>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Manage all campus events</p>
          </div>

          <div className="card">
            <h3><i className="fas fa-database"></i> Backend Integration Required</h3>
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <i className="fas fa-code-branch" style={{ fontSize: '3rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}></i>
              <p style={{ color: 'var(--text-secondary)' }}>
                Event management features will be available after backend implementation.
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '1rem' }}>
                This page will include:
                <ul style={{ textAlign: 'left', marginTop: '0.5rem' }}>
                  <li>Event creation/editing</li>
                  <li>Approval workflows</li>
                  <li>Event analytics</li>
                  <li>Bulk operations</li>
                </ul>
              </p>
            </div>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
};

export default AdminEvents;