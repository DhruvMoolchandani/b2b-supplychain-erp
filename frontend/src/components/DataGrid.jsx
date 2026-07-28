import React, { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

export const DataGrid = ({ data }) => {
  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  return (
    <div className="glass-panel" style={{ padding: '1rem', marginTop: '1rem' }}>
      <h3>Inventory Grid ({data.length} items)</h3>
      <div className="virtual-grid-container" ref={parentRef}>
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, width: '100%', position: 'relative' }}>
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const product = data[virtualRow.index];
            return (
              <div
                key={virtualRow.key}
                className="grid-row"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="cell" style={{ fontWeight: 600 }}>{product.sku}</div>
                <div className="cell">{product.name}</div>
                <div className="cell" style={{ color: product.stockQuantity < 50 ? 'var(--status-backordered)' : 'inherit' }}>
                  {product.stockQuantity} in stock
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
