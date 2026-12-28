import React, { useState } from 'react';

export interface SilkPortraitData {
  id: string;
  name: string;
  warp: string;
  weft: string;
  border: string;
  zari: string;
  image?: string;
}

interface SilkPortraitProps {
  silk: SilkPortraitData;
  size?: 'hero' | 'arch' | 'card' | 'bridal' | 'thumb';
  priority?: boolean;
  className?: string;
}

/**
 * Displays a crisp WebP portrait when available, with an immediate museum-grade
 * procedural Kanjivaram couture silk silhouette rendered underneath so there is
 * NEVER a broken image, layout shift (CLS = 0), or blank card on any connection.
 */
export const SilkPortrait: React.FC<SilkPortraitProps> = ({
  silk,
  size = 'card',
  priority = false,
  className = '',
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const gradId = `sp-${silk.id}-${size}`;
  const zariId = `sz-${silk.id}-${size}`;
  const borderId = `sb-${silk.id}-${size}`;

  const showImg = Boolean(silk.image && !imgFailed);

  return (
    <div className={`silk-portrait silk-portrait--${size} ${className}`}>
      {/* Crafted silk saree couture figure fallback / instant placeholder */}
      <svg
        viewBox="0 0 320 460"
        className="silk-portrait__svg"
        role="img"
        aria-label={silk.name}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={silk.warp} />
            <stop offset="52%" stopColor={silk.weft} />
            <stop offset="100%" stopColor={silk.border} />
          </linearGradient>
          <linearGradient id={zariId} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={silk.zari} />
            <stop offset="50%" stopColor="#FFF0C4" />
            <stop offset="100%" stopColor="#B98732" />
          </linearGradient>
          <linearGradient id={borderId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={silk.border} />
            <stop offset="100%" stopColor="#14090D" />
          </linearGradient>
          <radialGradient id={`${gradId}-glow`} cx="50%" cy="22%" r="55%">
            <stop offset="0%" stopColor="rgba(255,235,195,0.45)" />
            <stop offset="100%" stopColor="rgba(255,235,195,0)" />
          </radialGradient>
        </defs>

        {/* Ambient aura behind silhouette */}
        <circle cx="160" cy="112" r="96" fill={`url(#${gradId}-glow)`} />

        {/* Flowing hair & shoulders */}
        <path
          d="M114 96 C112 46 208 46 206 96 C214 148 228 198 214 236 L106 236 C92 198 106 148 114 96Z"
          fill="#1B1310"
        />

        {/* Delicate head & neck silhouette in warm luminous bronze */}
        <ellipse cx="160" cy="96" rx="28" ry="34" fill="#B87D58" />
        <path d="M148 124 H172 L176 154 H144 Z" fill="#A66B48" />
        {/* Hair parting & bun halo */}
        <path
          d="M132 88 C134 62 186 62 188 88 C176 74 144 74 132 88Z"
          fill="#160F0C"
        />
        {/* Traditional jasmine gajra glow */}
        <path
          d="M128 84 Q160 66 192 84"
          stroke="rgba(255,248,232,0.85)"
          strokeWidth="4"
          strokeDasharray="3 4"
          fill="none"
          strokeLinecap="round"
        />
        {/* Subtle bindi */}
        <circle cx="160" cy="90" r="2.2" fill="#8C1B2D" />
        {/* Antique gold jhumkas */}
        <path d="M131 106 L127 118 Q131 122 135 118 Z" fill={`url(#${zariId})`} />
        <path d="M189 106 L185 118 Q189 122 193 118 Z" fill={`url(#${zariId})`} />

        {/* Temple gold choker */}
        <path
          d="M142 142 Q160 156 178 142"
          stroke={`url(#${zariId})`}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="160" cy="151" r="4" fill={`url(#${zariId})`} />

        {/* Fitted silk blouse */}
        <path
          d="M108 172 C122 152 198 152 212 172 L226 226 H94 Z"
          fill={silk.border}
        />
        <path
          d="M108 172 C120 156 142 154 148 156 Q160 184 172 156 C178 154 200 156 212 172"
          stroke={`url(#${zariId})`}
          strokeWidth="2.5"
          fill="none"
        />

        {/* Lower saree skirt with sweeping pleated folds */}
        <path
          d="M106 232 C100 310 78 390 68 456 H252 C242 390 220 310 214 232 Z"
          fill={`url(#${gradId})`}
        />

        {/* Center vertical pleats catching the studio lamp */}
        <path d="M134 232 L120 456" stroke="rgba(255,240,210,0.22)" strokeWidth="2.5" />
        <path d="M148 232 L140 456" stroke="rgba(16,6,12,0.34)" strokeWidth="3.5" />
        <path d="M162 232 L160 456" stroke="rgba(255,240,210,0.26)" strokeWidth="3" />
        <path d="M176 232 L182 456" stroke="rgba(16,6,12,0.32)" strokeWidth="3.5" />
        <path d="M190 232 L204 456" stroke="rgba(255,240,210,0.18)" strokeWidth="2.5" />

        {/* Broad diagonal Kanjivaram pallu sweep */}
        <path
          d="M114 156 L192 152 C202 222 198 282 146 378 L88 332 C104 268 106 216 114 156 Z"
          fill={`url(#${gradId})`}
        />
        {/* Zari pallu edge */}
        <path
          d="M114 156 C106 216 104 268 88 332"
          stroke={`url(#${zariId})`}
          strokeWidth="12"
          fill="none"
        />
        <path
          d="M192 152 C202 222 198 282 146 378"
          stroke={`url(#${zariId})`}
          strokeWidth="8"
          fill="none"
        />

        {/* Woven zari buti dots across saree & pallu */}
        {[
          [134, 212], [164, 200], [156, 236], [136, 272], [168, 286],
          [124, 316], [186, 336], [110, 384], [148, 392], [192, 392], [218, 376],
        ].map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx},${cy})`}>
            <path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6Z" fill={`url(#${zariId})`} opacity="0.88" />
          </g>
        ))}

        {/* Rich temple zari lower border */}
        <path d="M72 412 H248 L254 458 H66 Z" fill={`url(#${borderId})`} />
        <path d="M74 412 H246" stroke={`url(#${zariId})`} strokeWidth="5" />
        <path
          d="M74 412 L84 400 L94 412 L104 400 L114 412 L124 400 L134 412 L144 400 L154 412 L164 400 L174 412 L184 400 L194 412 L204 400 L214 412 L224 400 L234 412 L244 400"
          stroke={`url(#${zariId})`}
          strokeWidth="2.4"
          fill="none"
        />
        <path d="M70 434 H250" stroke={`url(#${zariId})`} strokeWidth="3" strokeDasharray="8 6" />
        <path d="M68 448 H252" stroke={`url(#${zariId})`} strokeWidth="4" />

        {/* Gold waist belt (oddiyanam) hint */}
        <path
          d="M114 234 Q160 246 206 234"
          stroke={`url(#${zariId})`}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>

      {showImg && (
        <img
          src={silk.image}
          alt={silk.name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={`silk-portrait__img ${imgLoaded ? 'is-loaded' : ''}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
        />
      )}
    </div>
  );
};
