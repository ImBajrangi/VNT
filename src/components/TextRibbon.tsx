import React from 'react';
import { BRAND } from '../data/brand';

/**
 * Bottom kumkum text ribbon (Pseudocode #18):
 * Runs continuously via pure GPU transform: translate3d so battery & mobile frames
 * stay razor smooth.
 */
export const TextRibbon: React.FC = () => {
  const repeated = [...BRAND.ribbonItems, ...BRAND.ribbonItems];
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
