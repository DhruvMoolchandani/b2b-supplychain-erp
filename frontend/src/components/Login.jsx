import React, { useState, useEffect } from 'react';
import { useTenantStore } from '../store/tenantStore';

export const Login = () => {
  const { login } = useTenantStore();
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [role, setRole] = useState('FACTORY_MANAGER');

  const roles = [
    'FACTORY_MANAGER',
    'LOGISTICS_COORDINATOR',
    'STORE_MANAGER',
    'REGIONAL_AUDITOR',
    'SUPER_ADMIN'
  ];

  useEffect(() => {
    fetch('http://localhost:8080/api/v1/tenants')
      .then(res => res.json())
      .then(data => {
        setTenants(data);
        if (data.length > 0) {
          setSelectedTenant(data[0].id.toString());
        }
      })
      .catch(e => console.error(e));
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (role === 'SUPER_ADMIN') {
      login('0', role); // Super admin doesn't need a specific tenant
    } else {
      if (!selectedTenant) {
        alert("Please select a company/tenant");
        return;
      }
      login(selectedTenant, role);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>ERP-Lite Login</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontWeight: 600 }}>Persona Role</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              {roles.map(r => (
                <option key={r} value={r}>{r.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {role !== 'SUPER_ADMIN' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Company (Tenant)</label>
              <select 
                value={selectedTenant} 
                onChange={(e) => setSelectedTenant(e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
                {tenants.length === 0 && <option value="">No companies found...</option>}
              </select>
            </div>
          )}

          <button type="submit" style={{ marginTop: '1rem', padding: '10px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
};
