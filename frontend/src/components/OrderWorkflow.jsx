import React from 'react';

const statusColors = {
  PENDING: 'var(--status-pending)',
  APPROVED: 'var(--status-approved)',
  PACKING: 'var(--status-packing)',
  SHIPPED: 'var(--status-shipped)',
  BACKORDERED: 'var(--status-backordered)',
};

export const OrderWorkflow = ({ status, onApprove }) => {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
      <h3>Live Order Workflow</h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Order-to-Fulfillment State Machine</p>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span className="status-badge" style={{ backgroundColor: statusColors[status] }}>
          {status}
        </span>
        
        {status === 'PENDING' && (
          <button className="btn" onClick={onApprove}>Approve & Check Stock</button>
        )}
      </div>

      <div className="workflow-container">
        {['PENDING', 'APPROVED', 'PACKING', 'SHIPPED'].map((step, idx) => {
          const isActive = status === step || (status === 'BACKORDERED' && step === 'PENDING');
          const isPast = ['APPROVED', 'PACKING', 'SHIPPED'].indexOf(status) >= idx;
          
          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
              <div 
                className="workflow-step"
                style={{
                  backgroundColor: isActive || isPast ? 'var(--accent-color)' : 'var(--bg-secondary)',
                  color: isActive || isPast ? 'white' : 'var(--text-secondary)'
                }}
              >
                {step}
              </div>
              {idx < 3 && <div style={{ width: '40px', height: '2px', background: 'var(--border-color)', margin: '0 0.5rem' }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
