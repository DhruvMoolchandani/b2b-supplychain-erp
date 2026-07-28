import React, { useState, useEffect } from 'react';
import { useTenantStore } from '../store/tenantStore';

export const SuperAdminDashboard = () => {
  const { userRole } = useTenantStore();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [companyData, setCompanyData] = useState({
    name: '',
    address: '',
    email: '',
    contactNo: '',
    ceo: ''
  });

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8080/api/v1/tenants', {
        headers: {
          'X-Role': userRole,
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const createCompany = async (e) => {
    e.preventDefault();
    if (!companyData.name) return;

    try {
      await fetch('http://localhost:8080/api/v1/tenants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Role': userRole,
        },
        body: JSON.stringify(companyData),
      });
      setShowModal(false);
      setCompanyData({ name: '', address: '', email: '', contactNo: '', ceo: '' });
      fetchCompanies();
    } catch (e) {
      console.error(e);
      alert("Failed to create company.");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Root Dashboard (Super Admin)</h2>
        <button onClick={() => setShowModal(true)} style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
          + Onboard New Company
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem' }}>
        <h3>Registered Tenants</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr style={{ background: '#f5f5f5', textAlign: 'left', color: '#333' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Tenant ID</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Company Name</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>CEO</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Contact</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Address</th>
            </tr>
          </thead>
          <tbody>
            {companies.map(c => (
              <tr key={c.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{c.id}</td>
                <td style={{ padding: '12px' }}>{c.name}</td>
                <td style={{ padding: '12px' }}>{c.ceo || 'N/A'}</td>
                <td style={{ padding: '12px' }}>
                  <div>{c.email || 'N/A'}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>{c.contactNo}</div>
                </td>
                <td style={{ padding: '12px' }}>{c.address || 'N/A'}</td>
              </tr>
            ))}
            {companies.length === 0 && (
              <tr><td colSpan={5} style={{ padding: '12px', textAlign: 'center' }}>No companies registered yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', background: 'white', color: '#333', minWidth: '500px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Onboard New Enterprise</h3>
            <form onSubmit={createCompany} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Company Name</label>
                <input type="text" value={companyData.name} onChange={(e) => setCompanyData({...companyData, name: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>CEO Name</label>
                <input type="text" value={companyData.ceo} onChange={(e) => setCompanyData({...companyData, ceo: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Email Address</label>
                  <input type="email" value={companyData.email} onChange={(e) => setCompanyData({...companyData, email: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Contact Number</label>
                  <input type="text" value={companyData.contactNo} onChange={(e) => setCompanyData({...companyData, contactNo: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>HQ Address</label>
                <textarea value={companyData.address} onChange={(e) => setCompanyData({...companyData, address: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" style={{ flex: 1, padding: '10px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Register Company</button>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', background: '#ccc', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
