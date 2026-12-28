import React from 'react';
import { useStore } from '../store/StoreContext';

/**
 * Bottom kumkum text ribbon:
 * Reads highlight lines live from Supabase (`brand.ribbonItems`) and runs via pure GPU translate3d.
 */
export const TextRibbon: React.FC = () => {
  const { brand } = useStore();
  if (!brand.ribbonItems || brand.ribbonItems.length === 0) return null;
  const repeated = [...brand.ribbonItems, ...brand.ribbonItems];
  return (
    <div className="ribbon" role="region" aria-label="House highlights">
      <div className="ribbon__track">
        {repeated.map((line, i) => (
          <span key={i} className="ribbon__item">
            <span className="ribbon__diamond" aria-hidden="true">
              ◆
            </span>
            {line}
          </span>
        ))}
      </div>
    </div>
  );
};
