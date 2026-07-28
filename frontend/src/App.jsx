import { useState, useMemo } from 'react';
import { useTenantStore } from './store/tenantStore';
import { RoleDashboard } from './components/RoleDashboard';
import { Login } from './components/Login';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';

function App() {
  const { tenantId, userRole, isLoggedIn, logout } = useTenantStore();

  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <div className="dashboard-container">
      <header className="header">
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>ERP-Lite Dashboard</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Persona-Based Tracker</p>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {userRole !== 'SUPER_ADMIN' && (
              <span style={{ fontWeight: 600 }}>Company ID: {tenantId} | </span>
            )}
            <span style={{ fontWeight: 600, color: 'var(--accent-color)' }}>{userRole.replace('_', ' ')}</span>
            <button onClick={logout} style={{ marginLeft: '10px', padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc', cursor: 'pointer' }}>Logout</button>
          </div>
        </div>
      </header>

      <main>
        {userRole === 'SUPER_ADMIN' ? <SuperAdminDashboard /> : <RoleDashboard />}
      </main>
    </div>
  );
}

export default App;
