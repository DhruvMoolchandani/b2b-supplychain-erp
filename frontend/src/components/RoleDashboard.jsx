import React, { useEffect, useState } from 'react';
import { useTenantStore } from '../store/tenantStore';

export const RoleDashboard = () => {
  const { userRole, tenantId } = useTenantStore();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8080/api/v1/devices', {
        headers: {
          'X-Tenant-ID': tenantId,
          'X-Role': userRole,
        }
      });
      if (res.ok) {
        const data = await res.json();
        setDevices(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [userRole, tenantId]);

  const handleAction = async (endpoint, payload) => {
    try {
      await fetch(`http://localhost:8080/api/v1/devices/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
          'X-Role': userRole,
        },
        body: JSON.stringify(payload),
      });
      fetchDevices();
    } catch (e) {
      console.error(e);
    }
  };

  const [showForm, setShowForm] = useState(false);
  const [formSpecs, setFormSpecs] = useState([{ key: 'Type', value: 'Smartphone' }, { key: 'Color', value: 'Black' }]);
  const [formQuantity, setFormQuantity] = useState(1);

  const [activeAction, setActiveAction] = useState(null); // { type: 'SHIP'|'RECEIVE'|'SELL', deviceId }
  const [actionData, setActionData] = useState({});

  const handleManufactureSubmit = (e) => {
    e.preventDefault();
    const specsObj = {};
    formSpecs.forEach(spec => {
      if (spec.key.trim()) specsObj[spec.key.trim()] = spec.value;
    });

    handleAction('manufacture', {
      quantity: formQuantity,
      manufacturingSpecs: specsObj
    });
    setShowForm(false);
  };

  const [searchQuery, setSearchQuery] = useState('');

  const handleActionSubmit = (e) => {
    e.preventDefault();
    if (activeAction.type === 'SHIP') {
      handleAction(`${activeAction.deviceId}/ship`, { logisticsInfo: actionData });
    } else if (activeAction.type === 'RECEIVE') {
      handleAction(`${activeAction.deviceId}/receive`, { retailInfo: actionData });
    } else if (activeAction.type === 'SELL') {
      handleAction(`${activeAction.deviceId}/sell`, { customerInfo: { ...actionData, date: new Date().toISOString() } });
    }
    setActiveAction(null);
  };

  const startAction = (type, deviceId) => {
    setActiveAction({ type, deviceId });
    if (type === 'SHIP') setActionData({ trackingNumber: '', carrier: 'FedEx', eta: '2 Days' });
    if (type === 'RECEIVE') setActionData({ price: 1999.99, promo: 'None' });
    if (type === 'SELL') setActionData({ name: '', contactNumber: '', address: '', paymentMode: 'Credit Card' });
  };

  const addSpec = () => setFormSpecs([...formSpecs, { key: '', value: '' }]);
  const updateSpec = (index, field, val) => {
    const newSpecs = [...formSpecs];
    newSpecs[index][field] = val;
    setFormSpecs(newSpecs);
  };
  const removeSpec = (index) => setFormSpecs(formSpecs.filter((_, i) => i !== index));

  if (loading) return <div>Loading data for {userRole}...</div>;

  const filteredDevices = devices.filter(device => 
    JSON.stringify(device).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>{userRole} Dashboard</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Search by customer, serial, specs..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '250px' }}
          />
          {userRole === 'FACTORY_MANAGER' && !showForm && (
            <button onClick={() => setShowForm(true)} style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
              + Manufacture Product
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1rem' }}>
          <h3>Manufacture Batch</h3>
          <form onSubmit={handleManufactureSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Product Configuration (Specs)</label>
              {formSpecs.map((spec, index) => (
                <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="text" placeholder="Key (e.g. CPU)" value={spec.key} onChange={(e) => updateSpec(index, 'key', e.target.value)} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  <input type="text" placeholder="Value (e.g. i9)" value={spec.value} onChange={(e) => updateSpec(index, 'value', e.target.value)} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  {formSpecs.length > 1 && <button type="button" onClick={() => removeSpec(index)} style={{ padding: '4px 8px', background: '#ff4d4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>X</button>}
                </div>
              ))}
              <button type="button" onClick={addSpec} style={{ alignSelf: 'flex-start', padding: '4px 8px', fontSize: '0.8rem', background: '#e0e0e0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add Configuration Field</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', width: '150px' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Quantity</label>
              <input type="number" min="1" max="1000" value={formQuantity} onChange={(e) => setFormQuantity(parseInt(e.target.value))} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Submit Batch</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: '8px 16px', background: 'transparent', color: '#555', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {activeAction && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', background: 'white', color: '#333', minWidth: '400px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Process Device ID: {activeAction.deviceId} ({activeAction.type})</h3>
            <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {activeAction.type === 'SHIP' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Tracking Number</label>
                    <input type="text" value={actionData.trackingNumber} onChange={(e) => setActionData({...actionData, trackingNumber: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Carrier</label>
                    <input type="text" value={actionData.carrier} onChange={(e) => setActionData({...actionData, carrier: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                </>
              )}

              {activeAction.type === 'RECEIVE' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Retail Price ($)</label>
                    <input type="number" step="0.01" value={actionData.price} onChange={(e) => setActionData({...actionData, price: parseFloat(e.target.value)})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                </>
              )}

              {activeAction.type === 'SELL' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Customer Name</label>
                    <input type="text" value={actionData.name} onChange={(e) => setActionData({...actionData, name: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Contact Number</label>
                    <input type="text" value={actionData.contactNumber} onChange={(e) => setActionData({...actionData, contactNumber: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Address</label>
                    <textarea value={actionData.address} onChange={(e) => setActionData({...actionData, address: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Payment Mode</label>
                    <select value={actionData.paymentMode} onChange={(e) => setActionData({...actionData, paymentMode: e.target.value})} style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc', color: '#333' }}>
                      <option>Credit Card</option>
                      <option>Debit Card</option>
                      <option>Cash</option>
                      <option>Bank Transfer</option>
                      <option>Financing</option>
                    </select>
                  </div>

                  {actionData.paymentMode === 'Financing' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px', border: '1px dashed #ccc' }}>
                      <h4 style={{ margin: 0, color: '#333' }}>Financing Details</h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Finance Company</label>
                        <input type="text" value={actionData.financeCompany || ''} onChange={(e) => setActionData({...actionData, financeCompany: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Loan Amount ($)</label>
                        <input type="number" value={actionData.loanAmount || ''} onChange={(e) => setActionData({...actionData, loanAmount: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Down Payment / Amount Paid ($)</label>
                        <input type="number" value={actionData.amountPaid || ''} onChange={(e) => setActionData({...actionData, amountPaid: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Tenure (Months)</label>
                        <input type="number" value={actionData.tenure || ''} onChange={(e) => setActionData({...actionData, tenure: e.target.value})} required style={{ padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }} />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" style={{ flex: 1, padding: '10px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Confirm</button>
                <button type="button" onClick={() => setActiveAction(null)} style={{ flex: 1, padding: '10px', background: '#ccc', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ background: '#f5f5f5', textAlign: 'left' }}>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>ID</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Serial Number</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Status</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Abstraction Data</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredDevices.map(device => (
            <tr key={device.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px' }}>{device.id}</td>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>{device.serialNumber}</td>
              <td style={{ padding: '12px' }}>
                <span style={{ padding: '4px 8px', borderRadius: '4px', background: '#e0e0e0', fontSize: '0.85rem' }}>
                  {device.status}
                </span>
              </td>
              <td style={{ padding: '12px', fontSize: '0.85rem', maxWidth: '400px', overflowX: 'auto' }}>
                {device.manufacturingSpecs && <div><strong>Factory:</strong> {JSON.stringify(device.manufacturingSpecs)}</div>}
                {device.logisticsInfo && <div><strong>Logistics:</strong> {JSON.stringify(device.logisticsInfo)}</div>}
                {device.retailInfo && <div><strong>Retail:</strong> {JSON.stringify(device.retailInfo)}</div>}
                {device.customerInfo && <div><strong>Customer:</strong> {JSON.stringify(device.customerInfo)}</div>}
                {device.events && (
                  <div style={{ marginTop: '8px', borderTop: '1px dashed #ccc', paddingTop: '8px' }}>
                    <strong>Audit Trail:</strong>
                    {device.events.map((e) => (
                      <div key={e.id} style={{ color: '#555', marginTop: '4px' }}>
                        [{new Date(e.timestamp).toLocaleTimeString()}] {e.performedByRole} : {e.action}
                      </div>
                    ))}
                  </div>
                )}
              </td>
              <td style={{ padding: '12px' }}>
                {userRole === 'LOGISTICS_COORDINATOR' && device.status === 'MANUFACTURED' && (
                  <button onClick={() => startAction('SHIP', device.id)}>Ship Item</button>
                )}
                {userRole === 'STORE_MANAGER' && device.status === 'IN_TRANSIT' && (
                  <button onClick={() => startAction('RECEIVE', device.id)}>Receive</button>
                )}
                {userRole === 'STORE_MANAGER' && device.status === 'IN_STORE' && (
                  <button onClick={() => startAction('SELL', device.id)}>Sell (POS)</button>
                )}
              </td>
            </tr>
          ))}
          {filteredDevices.length === 0 && (
            <tr><td colSpan={5} style={{ padding: '12px', textAlign: 'center' }}>No devices found matching your search.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
