'use client';

import type { ReactNode } from 'react';
import type { Palette, Project } from '../data/portfolio';
import { optimizedImage } from '../lib/cloudinary-url';

/**
 * Generated "key art" for thumbnails — layered gradients, light falloff and a motif.
 * No stock imagery: every card is art-directed from its palette.
 */
export function PosterBackdrop({ palette, children, className = '' }: { palette: Palette; children?: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 85% 10%, ${palette.via} 0%, transparent 60%),
          radial-gradient(90% 80% at 0% 100%, ${palette.from} 0%, transparent 70%),
          linear-gradient(160deg, ${palette.from} 0%, ${palette.to} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-1/4 -top-1/3 h-[140%] w-[70%] rotate-[18deg] opacity-40 blur-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent}55, transparent)` }}
      />
      <div aria-hidden className="absolute inset-0 opacity-[0.18] [background-image:repeating-linear-gradient(0deg,rgba(255,255,255,0.06)_0px,rgba(255,255,255,0.06)_1px,transparent_1px,transparent_4px)]" />
      {children}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
    </div>
  );
}

/** Motif illustrations for each Original, built from the project's own architecture. */
export function ProjectArt({ project, className = '' }: { project: Project; className?: string }) {
  const a = project.palette.accent;
  return (
    <PosterBackdrop palette={project.palette} className={className}>
      {project.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={optimizedImage(project.image, 1400)} alt={`${project.title} — project preview`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`g-${project.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={a} stopOpacity="0.55" />
            <stop offset="100%" stopColor={a} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="290" cy="120" r="130" fill={`url(#g-${project.id})`} />
        <ExtraMotif motif={project.motif} a={a} />
        {project.motif === 'shield' && (
          <g transform="translate(232 40)" fill="none" stroke={a} strokeOpacity="0.85">
            <path d="M58 0 L116 22 V78 C116 120 90 146 58 160 C26 146 0 120 0 78 V22 Z" strokeWidth="2" />
            <path d="M58 16 L102 33 V78 C102 111 82 132 58 144 C34 132 14 111 14 78 V33 Z" strokeWidth="1" strokeOpacity="0.4" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1="30" x2={i % 2 ? 72 : 86} y1={56 + i * 14} y2={56 + i * 14} strokeWidth="3" strokeLinecap="round" strokeOpacity={0.35 + i * 0.1} />
            ))}
            <path d="M40 124 l12 12 l26 -28" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {project.motif === 'flow' && (
          <g fill="none" stroke={a}>
            <rect x="200" y="56" width="150" height="94" rx="12" strokeWidth="2" strokeOpacity="0.85" />
            <rect x="214" y="72" width="28" height="20" rx="4" strokeOpacity="0.7" />
            <line x1="214" x2="330" y1="124" y2="124" strokeWidth="3" strokeOpacity="0.4" strokeDasharray="18 8" />
            <g transform="translate(176 196)" fontFamily="Inter" fontSize="10" fill={a} stroke="none" letterSpacing="2">
              <circle cx="16" cy="16" r="16" fill="none" stroke={a} strokeWidth="2" />
              <path d="M34 16 h46" stroke={a} strokeWidth="2" />
              <circle cx="96" cy="16" r="16" fill="none" stroke={a} strokeWidth="2" strokeOpacity="0.8" />
              <path d="M112 8 l38 -22 M112 24 l38 22" stroke={a} strokeWidth="2" strokeOpacity="0.6" />
              <circle cx="166" cy="-18" r="10" fill={a} fillOpacity="0.8" />
              <circle cx="166" cy="50" r="10" fill="none" stroke={a} strokeWidth="2" strokeOpacity="0.5" />
            </g>
          </g>
        )}
        {project.motif === 'tenants' && (
          <g fill="none" stroke={a}>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={196 + c * 44}
                  y={50 + r * 44}
                  width="34"
                  height="34"
                  rx="7"
                  strokeWidth="1.6"
                  strokeOpacity={0.25 + ((r + c) % 3) * 0.25}
                  fill={(r + c) % 4 === 0 ? a : 'none'}
                  fillOpacity="0.25"
                />
              )),
            )}
            <path d="M188 200 h190" strokeWidth="2" strokeOpacity="0.7" />
            <path d="M188 214 h190" strokeWidth="1" strokeOpacity="0.35" />
            <path d="M188 228 h190" strokeWidth="1" strokeOpacity="0.2" />
          </g>
        )}
      </svg>
      )}
    </PosterBackdrop>
  );
}

/** Additional motifs, drawn in the same line-art style as the original three. */
function ExtraMotif({ motif, a }: { motif: Project['motif']; a: string }) {
  const line = {
    fill: 'none',
    stroke: a,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (motif) {
    case 'brain':
      return (
        <g {...line} transform="translate(214 44)">
          <path d="M70 10 C40 -4 12 18 20 46 C0 56 4 92 30 98 C34 124 66 134 70 112 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M70 10 C100 -4 128 18 120 46 C140 56 136 92 110 98 C106 124 74 134 70 112 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M70 10 V112 M36 52 C50 52 56 60 70 60 M104 52 C90 52 84 60 70 60 M38 84 C52 84 58 76 70 76 M102 84 C88 84 82 76 70 76" strokeWidth="1.4" strokeOpacity="0.5" />
          {[[36, 52], [104, 52], [38, 84], [102, 84]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={a} stroke="none" fillOpacity="0.8" />
          ))}
        </g>
      );

    case 'code':
      return (
        <g {...line} transform="translate(200 50)">
          <rect x="0" y="0" width="160" height="110" rx="12" strokeWidth="2" strokeOpacity="0.85" />
          <path d="M0 24 H160" strokeWidth="1.4" strokeOpacity="0.4" />
          <circle cx="14" cy="12" r="3" fill={a} stroke="none" />
          <circle cx="26" cy="12" r="3" fill={a} stroke="none" fillOpacity="0.6" />
          <path d="M44 56 L28 70 L44 84 M116 56 L132 70 L116 84" strokeWidth="3" />
          <path d="M84 52 L74 88" strokeWidth="3" strokeOpacity="0.7" />
          <path d="M20 150 H140 M20 166 H100" strokeWidth="2" strokeOpacity="0.3" />
        </g>
      );

    case 'cloud':
      return (
        <g {...line} transform="translate(196 60)">
          <path d="M50 110 H150 C176 110 186 80 164 68 C170 36 128 22 110 46 C94 20 52 30 54 62 C28 64 24 110 50 110 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M70 140 V170 M110 140 V180 M150 140 V160" strokeWidth="2" strokeOpacity="0.45" strokeDasharray="6 8" />
          <circle cx="70" cy="176" r="5" fill={a} stroke="none" fillOpacity="0.8" />
          <circle cx="110" cy="186" r="5" fill={a} stroke="none" />
          <circle cx="150" cy="166" r="5" fill={a} stroke="none" fillOpacity="0.6" />
        </g>
      );

    case 'rocket':
      return (
        <g {...line} transform="translate(236 34)">
          <path d="M60 0 C90 24 96 70 84 110 H36 C24 70 30 24 60 0 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <circle cx="60" cy="52" r="14" strokeWidth="2" />
          <path d="M36 92 L14 126 L40 116 M84 92 L106 126 L80 116" strokeWidth="2" strokeOpacity="0.7" />
          <path d="M48 124 C48 150 60 168 60 168 C60 168 72 150 72 124" strokeWidth="2.4" strokeOpacity="0.55" />
          <path d="M20 160 l6 10 M100 150 l6 10 M60 184 v14" strokeWidth="2" strokeOpacity="0.3" />
        </g>
      );

    case 'chart':
      return (
        <g {...line} transform="translate(200 50)">
          <path d="M0 0 V150 H170" strokeWidth="2" strokeOpacity="0.7" />
          {[28, 62, 44, 96, 122].map((h, i) => (
            <rect key={i} x={16 + i * 32} y={146 - h} width="20" height={h} rx="4" strokeWidth="1.8" fill={a} fillOpacity={0.12 + i * 0.06} strokeOpacity="0.8" />
          ))}
          <path d="M10 112 L58 84 L100 96 L150 30" strokeWidth="3" strokeOpacity="0.9" />
          <circle cx="150" cy="30" r="6" fill={a} stroke="none" />
        </g>
      );

    case 'cart':
      return (
        <g {...line} transform="translate(214 46)">
          <path d="M0 8 H26 L48 98 H128 L146 40 H34" strokeWidth="2.6" strokeOpacity="0.9" />
          <circle cx="64" cy="124" r="9" strokeWidth="2.4" />
          <circle cx="112" cy="124" r="9" strokeWidth="2.4" />
          <path d="M60 60 H132 M56 78 H124" strokeWidth="1.6" strokeOpacity="0.4" />
          <rect x="70" y="-6" width="40" height="34" rx="6" strokeWidth="1.8" fill={a} fillOpacity="0.18" strokeOpacity="0.7" />
        </g>
      );

    case 'mobile':
      return (
        <g {...line} transform="translate(246 36)">
          <rect x="0" y="0" width="96" height="176" rx="18" strokeWidth="2.4" strokeOpacity="0.9" />
          <path d="M34 12 H62" strokeWidth="3" strokeOpacity="0.5" />
          <rect x="12" y="34" width="72" height="44" rx="8" strokeWidth="1.6" fill={a} fillOpacity="0.16" strokeOpacity="0.7" />
          <path d="M12 98 H84 M12 114 H66 M12 130 H76" strokeWidth="2.4" strokeOpacity="0.35" />
          <circle cx="48" cy="158" r="5" strokeWidth="1.6" strokeOpacity="0.6" />
        </g>
      );

    case 'globe':
      return (
        <g {...line} transform="translate(210 40)">
          <circle cx="80" cy="80" r="76" strokeWidth="2.2" strokeOpacity="0.85" />
          <ellipse cx="80" cy="80" rx="32" ry="76" strokeWidth="1.4" strokeOpacity="0.5" />
          <path d="M4 80 H156 M14 44 H146 M14 116 H146" strokeWidth="1.4" strokeOpacity="0.45" />
          <circle cx="112" cy="56" r="6" fill={a} stroke="none" />
          <circle cx="54" cy="104" r="5" fill={a} stroke="none" fillOpacity="0.7" />
          <path d="M112 56 Q86 50 54 104" strokeWidth="1.8" strokeOpacity="0.8" strokeDasharray="4 6" />
        </g>
      );

    case 'database':
      return (
        <g {...line} transform="translate(232 36)">
          <ellipse cx="60" cy="20" rx="56" ry="18" strokeWidth="2.2" strokeOpacity="0.9" />
          <path d="M4 20 V112 C4 130 116 130 116 112 V20" strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M4 52 C4 70 116 70 116 52 M4 84 C4 102 116 102 116 84" strokeWidth="1.6" strokeOpacity="0.5" />
          <circle cx="94" cy="58" r="3" fill={a} stroke="none" />
          <circle cx="94" cy="90" r="3" fill={a} stroke="none" fillOpacity="0.7" />
        </g>
      );

    case 'lock':
      return (
        <g {...line} transform="translate(244 38)">
          <rect x="0" y="62" width="104" height="82" rx="14" strokeWidth="2.4" strokeOpacity="0.9" fill={a} fillOpacity="0.1" />
          <path d="M20 62 V40 C20 4 84 4 84 40 V62" strokeWidth="2.6" strokeOpacity="0.85" />
          <circle cx="52" cy="98" r="9" strokeWidth="2.4" />
          <path d="M52 107 V124" strokeWidth="3" />
        </g>
      );

    case 'chat':
      return (
        <g {...line} transform="translate(204 44)">
          <path d="M0 14 C0 6 6 0 14 0 H116 C124 0 130 6 130 14 V70 C130 78 124 84 116 84 H48 L22 108 V84 H14 C6 84 0 78 0 70 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M20 28 H104 M20 46 H84 M20 64 H64" strokeWidth="2.4" strokeOpacity="0.4" />
          <path d="M150 76 H168 C176 76 182 82 182 90 V134 C182 142 176 148 168 148 H164 V170 L142 148 H92 C84 148 78 142 78 134 V132" strokeWidth="2" strokeOpacity="0.55" />
          <circle cx="116" cy="104" r="4" fill={a} stroke="none" />
          <circle cx="132" cy="104" r="4" fill={a} stroke="none" fillOpacity="0.7" />
        </g>
      );

    case 'gear':
      return (
        <g {...line} transform="translate(220 40)">
          <circle cx="76" cy="76" r="26" strokeWidth="2.4" />
          <path d="M76 8 L88 8 L92 26 L106 32 L122 22 L130 30 L120 46 L126 60 L144 64 V76 V88 L126 92 L120 106 L130 122 L122 130 L106 120 L92 126 L88 144 H64 L60 126 L46 120 L30 130 L22 122 L32 106 L26 92 L8 88 V64 L26 60 L32 46 L22 30 L30 22 L46 32 L60 26 L64 8 Z" strokeWidth="2.2" strokeOpacity="0.85" />
          <circle cx="156" cy="150" r="14" strokeWidth="1.8" strokeOpacity="0.6" />
        </g>
      );

    case 'network':
      return (
        <g {...line} transform="translate(200 40)">
          <path d="M80 20 L28 80 M80 20 L140 70 M28 80 L60 150 M140 70 L110 150 M60 150 L110 150 M28 80 L140 70 M80 20 L80 110 M80 110 L60 150 M80 110 L110 150" strokeWidth="1.6" strokeOpacity="0.5" />
          {[[80, 20, 11], [28, 80, 9], [140, 70, 9], [60, 150, 8], [110, 150, 10], [80, 110, 7]].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} strokeWidth="2.2" fill={a} fillOpacity="0.2" strokeOpacity="0.9" />
          ))}
        </g>
      );

    case 'graduation':
      return (
        <g {...line} transform="translate(210 65)">
          <path d="M10 50 L90 10 L170 50 L90 90 Z" strokeWidth="3" />
          <path d="M45 68 V112 C70 135 110 135 135 112 V68" strokeWidth="2.5" />
          <path d="M170 50 V105" strokeWidth="2.5" />
          <circle cx="170" cy="115" r="7" fill={a} />
          <path d="M70 50 H110 M90 30 V70" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'medical':
      return (
        <g {...line} transform="translate(230 50)">
          <rect x="0" y="20" width="120" height="150" rx="18" strokeWidth="2.5" />
          <path d="M40 20 V5 H80 V20" strokeWidth="2.5" />
          <path d="M60 55 V125 M25 90 H95" strokeWidth="12" />
          <circle cx="60" cy="90" r="35" strokeWidth="1.5" strokeOpacity="0.35" />
        </g>
      );

    case 'wellness':
      return (
        <g {...line} transform="translate(230 45)">
          <path d="M60 170 C-10 120 20 50 60 10 C100 50 130 120 60 170 Z" strokeWidth="2.5" />
          <path d="M60 165 C60 110 50 65 60 10 M60 110 L35 75 M60 85 L90 55" strokeWidth="2" />
          <circle cx="135" cy="45" r="20" strokeWidth="1.5" strokeOpacity="0.5" />
          <circle cx="150" cy="100" r="8" fill={a} fillOpacity="0.5" />
        </g>
      );

    case 'food':
      return (
        <g {...line} transform="translate(230 45)">
          <path d="M40 10 V75 M20 10 V45 C20 65 60 65 60 45 V10" strokeWidth="2.5" />
          <path d="M40 75 V175" strokeWidth="3" />
          <path d="M100 10 C140 45 135 90 110 100 V175" strokeWidth="2.5" />
          <path d="M95 10 V55 M110 10 V55 M125 10 V55" strokeWidth="2" />
          <circle cx="85" cy="130" r="25" strokeWidth="1.5" strokeOpacity="0.4" />
        </g>
      );

    case 'interior':
      return (
        <g {...line} transform="translate(200 45)">
          <path d="M10 75 L100 10 L190 75" strokeWidth="3" />
          <path d="M30 65 V170 H170 V65" strokeWidth="2.5" />
          <rect x="55" y="90" width="45" height="45" rx="5" strokeWidth="2" />
          <rect x="115" y="90" width="35" height="80" rx="4" strokeWidth="2" />
          <path d="M30 170 H170" strokeWidth="3" />
        </g>
      );

    case 'gem':
      return (
        <g {...line} transform="translate(230 55)">
          <path d="M20 45 L55 10 H125 L160 45 L90 165 Z" strokeWidth="2.5" />
          <path d="M20 45 H160 M55 10 L70 45 L90 165 L110 45 L125 10" strokeWidth="1.5" />
          <path d="M55 10 L90 45 L125 10" strokeWidth="1.5" strokeOpacity="0.5" />
          <circle cx="90" cy="85" r="5" fill={a} />
        </g>
      );

    case 'party':
      return (
        <g {...line} transform="translate(210 40)">
          <path d="M20 20 L45 50 L35 95 L10 65 Z M150 10 L125 45 L140 90 L165 55 Z" strokeWidth="2" />
          <path d="M70 20 L90 45 L110 20 M90 45 V90" strokeWidth="2.5" />
          <circle cx="90" cy="125" r="35" strokeWidth="2" />
          <path d="M90 90 V160 M55 125 H125" strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="35" cy="145" r="5" fill={a} />
          <circle cx="145" cy="140" r="7" fill={a} fillOpacity="0.6" />
        </g>
      );

    case 'scales':
      return (
        <g {...line} transform="translate(220 40)">
          <path d="M80 15 V170 M30 170 H130 M50 145 H110" strokeWidth="3" />
          <path d="M20 55 H140 M80 15 L20 55 M80 15 L140 55" strokeWidth="2.5" />
          <path d="M20 55 L0 110 H40 Z M140 55 L120 110 H160 Z" strokeWidth="2" />
          <path d="M0 110 Q20 130 40 110 M120 110 Q140 130 160 110" strokeWidth="2" />
          <circle cx="80" cy="15" r="7" fill={a} />
        </g>
      );

    case 'newspaper':
      return (
        <g {...line} transform="translate(205 45)">
          <rect x="10" y="10" width="165" height="150" rx="8" strokeWidth="2.5" />
          <rect x="25" y="25" width="135" height="25" rx="3" strokeWidth="1.5" />
          <rect x="25" y="65" width="55" height="45" rx="3" strokeWidth="1.5" />
          <path d="M95 65 H160 M95 80 H150 M95 95 H160 M25 125 H160 M25 140 H120" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'leadership':
      return (
        <g {...line} transform="translate(220 45)">
          <circle cx="80" cy="35" r="25" strokeWidth="2.5" />
          <circle cx="25" cy="105" r="20" strokeWidth="2" />
          <circle cx="135" cy="105" r="20" strokeWidth="2" />
          <circle cx="80" cy="155" r="20" strokeWidth="2" />
          <path d="M80 60 L25 85 M80 60 L135 85 M80 60 V135 M45 105 H115" strokeWidth="2" strokeOpacity="0.6" />
        </g>
      );

    case 'coins':
      return (
        <g {...line} transform="translate(220 55)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 35} ${i * 12})`}>
              <ellipse cx="35" cy="25" rx="30" ry="12" strokeWidth="2" />
              <path d="M5 25 V60 C5 75 65 75 65 60 V25" strokeWidth="2" />
              <ellipse cx="35" cy="60" rx="30" ry="12" strokeWidth="2" />
            </g>
          ))}
          <path d="M15 150 L65 120 L105 135 L155 95" strokeWidth="3" />
        </g>
      );

    case 'user':
      return (
        <g {...line} transform="translate(235 40)">
          <circle cx="65" cy="55" r="35" strokeWidth="2.5" />
          <path d="M5 170 C5 115 35 95 65 95 C95 95 125 115 125 170 Z" strokeWidth="2.5" />
          <circle cx="65" cy="55" r="20" strokeWidth="1.5" strokeOpacity="0.4" />
          <path d="M25 145 H105" strokeWidth="1.5" strokeOpacity="0.4" />
        </g>
      );

    case 'leaf':
      return (
        <g {...line} transform="translate(225 40)">
          <path d="M20 155 C10 70 65 10 150 10 C150 95 100 165 20 155 Z" strokeWidth="2.5" />
          <path d="M20 155 C65 110 100 65 150 10 M65 110 L55 65 M100 75 L135 80" strokeWidth="2" />
          <circle cx="160" cy="155" r="12" strokeWidth="1.5" strokeOpacity="0.5" />
        </g>
      );

    // Business & productivity

    case 'shield':
      return (
        <g {...line} transform="translate(230 40)">
          <path d="M70 5 L130 30 V85 C130 125 105 155 70 175 C35 155 10 125 10 85 V30 Z" strokeWidth="2.5" />
          <path d="M42 88 L62 108 L102 62" strokeWidth="3" />
        </g>
      );

    case 'flow':
    case 'workflow':
      return (
        <g {...line} transform="translate(205 45)">
          <rect x="55" y="0" width="70" height="38" rx="8" strokeWidth="2.2" />
          <rect x="0" y="110" width="70" height="38" rx="8" strokeWidth="2.2" />
          <rect x="110" y="110" width="70" height="38" rx="8" strokeWidth="2.2" />
          <path d="M90 38 V65 H35 V110 M90 65 H145 V110" strokeWidth="2.2" />
          <circle cx="90" cy="65" r="5" fill={a} />
        </g>
      );

    case 'tenants':
      return (
        <g {...line} transform="translate(215 45)">
          <path d="M10 70 L90 10 L170 70" strokeWidth="2.5" />
          <rect x="25" y="70" width="130" height="105" rx="8" strokeWidth="2.2" />
          <path d="M55 175 V115 H125 V175 M65 90 H80 M100 90 H115" strokeWidth="2" />
          <circle cx="90" cy="45" r="8" fill={a} />
        </g>
      );

    case 'briefcase':
      return (
        <g {...line} transform="translate(220 65)">
          <rect x="5" y="40" width="150" height="100" rx="12" strokeWidth="2.5" />
          <path d="M50 40 V20 H110 V40 M5 85 H155 M65 85 V100 H95 V85" strokeWidth="2.5" />
          <path d="M25 60 H45 M115 60 H135" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'dashboard':
      return (
        <g {...line} transform="translate(205 45)">
          <rect x="0" y="0" width="180" height="145" rx="12" strokeWidth="2.5" />
          <path d="M0 35 H180" strokeWidth="1.5" strokeOpacity="0.5" />
          <rect x="15" y="50" width="65" height="38" rx="5" strokeWidth="2" />
          <rect x="100" y="50" width="65" height="38" rx="5" strokeWidth="2" />
          <rect x="15" y="103" width="150" height="25" rx="5" strokeWidth="2" />
          <circle cx="18" cy="17" r="3" fill={a} />
          <circle cx="30" cy="17" r="3" fill={a} fillOpacity="0.5" />
        </g>
      );

    case 'analytics':
      return (
        <g {...line} transform="translate(205 45)">
          <path d="M10 150 V10 M10 150 H175" strokeWidth="2" />
          <path d="M25 120 L65 85 L95 105 L155 35" strokeWidth="3" />
          <path d="M135 35 H155 V55" strokeWidth="2.5" />
          {[[25, 120], [65, 85], [95, 105], [155, 35]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill={a} />
          ))}
        </g>
      );

    case 'calendar':
    case 'calendar-event':
      return (
        <g {...line} transform="translate(225 45)">
          <rect x="0" y="15" width="140" height="145" rx="12" strokeWidth="2.5" />
          <path d="M0 55 H140 M35 0 V30 M105 0 V30" strokeWidth="2.5" />
          {[35, 70, 105].map((x) =>
            [80, 110, 140].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={a} fillOpacity="0.7" />
            ))
          )}
        </g>
      );

    case 'users':
      return (
        <g {...line} transform="translate(210 45)">
          <circle cx="90" cy="40" r="25" strokeWidth="2.5" />
          <circle cx="30" cy="65" r="18" strokeWidth="2" />
          <circle cx="150" cy="65" r="18" strokeWidth="2" />
          <path d="M45 160 C45 105 65 85 90 85 C115 85 135 105 135 160 Z" strokeWidth="2.5" />
          <path d="M0 145 C0 110 15 95 35 95 M180 145 C180 110 165 95 145 95" strokeWidth="2" />
        </g>
      );

    case 'handshake':
      return (
        <g {...line} transform="translate(205 65)">
          <path d="M5 45 L45 10 L80 25 L110 10 L175 45 L145 115 L110 95 L85 120 L60 95 L35 115 Z" strokeWidth="2.5" />
          <path d="M45 45 L75 70 L95 55 L125 80 M60 95 L80 75 M85 120 L105 95 M110 95 L130 75" strokeWidth="2.2" />
        </g>
      );

    case 'target':
      return (
        <g {...line} transform="translate(230 45)">
          <circle cx="80" cy="80" r="70" strokeWidth="2.2" />
          <circle cx="80" cy="80" r="45" strokeWidth="2" />
          <circle cx="80" cy="80" r="20" strokeWidth="2" />
          <path d="M80 80 L155 5 M125 5 H155 V35" strokeWidth="3" />
          <circle cx="80" cy="80" r="6" fill={a} />
        </g>
      );

    case 'landmark':
      return (
        <g {...line} transform="translate(210 45)">
          <path d="M10 55 L90 5 L170 55 Z M20 160 H160 M10 175 H170" strokeWidth="2.5" />
          {[35, 70, 110, 145].map((x) => (
            <g key={x}>
              <path d={`M${x - 10} 65 H${x + 10} V150 H${x - 10} Z`} strokeWidth="2" />
            </g>
          ))}
        </g>
      );

    case 'wallet':
      return (
        <g {...line} transform="translate(220 65)">
          <rect x="0" y="15" width="160" height="110" rx="14" strokeWidth="2.5" />
          <path d="M110 45 H165 V95 H110 C80 95 80 45 110 45 Z" strokeWidth="2.5" />
          <circle cx="115" cy="70" r="5" fill={a} />
          <path d="M20 40 H75" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'document':
    case 'article':
      return (
        <g {...line} transform="translate(230 40)">
          <path d="M15 5 H105 L145 45 V175 H15 Z" strokeWidth="2.5" />
          <path d="M105 5 V45 H145 M40 75 H120 M40 100 H120 M40 125 H105 M40 150 H90" strokeWidth="2" />
          <path d="M40 30 H80" strokeWidth="2.5" />
        </g>
      );

    case 'signature':
      return (
        <g {...line} transform="translate(210 65)">
          <path d="M5 100 C25 65 40 65 45 95 C50 120 65 105 80 80 C95 55 110 70 100 100 C90 130 125 125 155 95" strokeWidth="3" />
          <path d="M10 150 H170 M30 170 H150" strokeWidth="2" strokeOpacity="0.4" />
          <path d="M135 30 L155 10 L175 30 L155 50 Z" strokeWidth="2" />
        </g>
      );

    case 'bank':
      return (
        <g {...line} transform="translate(210 50)">
          <path d="M10 55 L90 5 L170 55 Z M10 160 H170 M0 175 H180" strokeWidth="2.5" />
          {[35, 70, 110, 145].map((x) => (
            <rect key={x} x={x - 8} y="65" width="16" height="85" rx="2" strokeWidth="2" />
          ))}
        </g>
      );

    case 'stethoscope':
      return (
        <g {...line} transform="translate(235 35)">
          <path d="M20 15 V65 C20 115 100 115 100 65 V15 M60 15 V65 C60 90 100 90 100 65" strokeWidth="3" />
          <circle cx="20" cy="10" r="9" strokeWidth="2" />
          <circle cx="60" cy="10" r="9" strokeWidth="2" />
          <path d="M100 65 V125 C100 155 145 155 145 125" strokeWidth="3" />
          <circle cx="145" cy="115" r="14" strokeWidth="2.5" />
        </g>
      );

    case 'heart':
      return (
        <g {...line} transform="translate(225 55)">
          <path d="M85 155 C55 125 5 90 5 50 C5 0 65 -5 85 35 C105 -5 165 0 165 50 C165 90 115 125 85 155 Z" strokeWidth="2.8" />
          <path d="M15 85 H55 L70 60 L95 110 L115 80 H155" strokeWidth="2.5" />
        </g>
      );

    case 'cross':
      return (
        <g {...line} transform="translate(245 45)">
          <path d="M55 5 H95 V55 H145 V95 H95 V145 H55 V95 H5 V55 H55 Z" strokeWidth="2.5" />
          <circle cx="75" cy="75" r="88" strokeWidth="1.3" strokeOpacity="0.35" />
        </g>
      );

    case 'shopping':
    case 'store':
      return (
        <g {...line} transform="translate(215 50)">
          <path d="M15 65 H165 L150 15 H30 Z" strokeWidth="2.5" />
          <path d="M25 65 V165 H155 V65 M70 165 V105 H110 V165" strokeWidth="2.5" />
          <path d="M15 65 C15 90 50 90 50 65 C50 90 85 90 85 65 C85 90 120 90 120 65 C120 90 165 90 165 65" strokeWidth="2" />
        </g>
      );

    case 'package':
      return (
        <g {...line} transform="translate(225 50)">
          <path d="M10 45 L80 10 L150 45 V135 L80 170 L10 135 Z" strokeWidth="2.5" />
          <path d="M10 45 L80 80 L150 45 M80 80 V170 M50 25 L120 60" strokeWidth="2" />
          <path d="M50 30 L110 60" strokeWidth="3" strokeOpacity="0.6" />
        </g>
      );

    case 'receipt':
      return (
        <g {...line} transform="translate(235 35)">
          <path d="M15 5 H125 V175 L105 160 L85 175 L65 160 L45 175 L15 160 Z" strokeWidth="2.5" />
          <path d="M35 40 H105 M35 65 H105 M35 90 H90 M35 120 H105" strokeWidth="2" />
          <circle cx="95" cy="140" r="10" fill={a} fillOpacity="0.25" />
        </g>
      );

    case 'delivery':
      return (
        <g {...line} transform="translate(205 70)">
          <path d="M5 20 H105 V110 H5 Z M105 50 H145 L175 80 V110 H105 Z" strokeWidth="2.5" />
          <circle cx="45" cy="120" r="16" strokeWidth="2.5" />
          <circle cx="140" cy="120" r="16" strokeWidth="2.5" />
          <path d="M120 65 H145 L165 85 H120 Z" strokeWidth="2" />
        </g>
      );

    case 'payment':
      return (
        <g {...line} transform="translate(215 65)">
          <rect x="0" y="15" width="165" height="105" rx="12" strokeWidth="2.5" />
          <path d="M0 48 H165 M25 85 H70 M25 102 H55" strokeWidth="2.5" />
          <circle cx="130" cy="90" r="14" strokeWidth="2" />
          <path d="M130 82 V98 M123 90 H137" strokeWidth="2" />
        </g>
      );

    case 'chef':
      return (
        <g {...line} transform="translate(230 45)">
          <path d="M45 65 C5 55 10 5 45 15 C55 -10 100 -5 105 20 C140 0 160 55 120 65 V95 H45 Z" strokeWidth="2.5" />
          <path d="M45 95 V160 H120 V95 M60 115 H105 M60 135 H105" strokeWidth="2" />
        </g>
      );

    case 'utensils':
      return (
        <g {...line} transform="translate(230 45)">
          <path d="M30 5 V65 M10 5 V40 C10 65 50 65 50 40 V5 M30 65 V175" strokeWidth="2.5" />
          <path d="M110 5 C145 35 140 80 115 95 V175 M100 5 V75 M120 5 V75" strokeWidth="2.5" />
        </g>
      );

    case 'coffee':
      return (
        <g {...line} transform="translate(225 65)">
          <path d="M15 40 H125 V125 C125 150 105 165 70 165 H65 C35 165 15 150 15 125 Z" strokeWidth="2.5" />
          <path d="M125 60 H145 C175 60 175 110 125 110 M40 15 C25 0 55 -5 40 -25 M75 15 C60 0 90 -5 75 -25 M105 15 C90 0 120 -5 105 -25" strokeWidth="2.5" />
          <path d="M35 85 H105" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'restaurant':
      return (
        <g {...line} transform="translate(210 45)">
          <path d="M10 75 L90 10 L170 75" strokeWidth="2.5" />
          <path d="M25 65 V170 H155 V65" strokeWidth="2.5" />
          <rect x="65" y="105" width="50" height="65" rx="5" strokeWidth="2" />
          <path d="M45 85 H65 M115 85 H135" strokeWidth="2" />
          <circle cx="90" cy="45" r="7" fill={a} />
        </g>
      );

    case 'house':
    case 'building':
      return (
        <g {...line} transform="translate(220 45)">
          <path d="M10 75 L90 10 L170 75 M25 65 V170 H155 V65" strokeWidth="2.5" />
          <rect x="65" y="105" width="50" height="65" rx="5" strokeWidth="2" />
          <rect x="40" y="85" width="20" height="25" rx="3" strokeWidth="2" />
          <rect x="120" y="85" width="20" height="25" rx="3" strokeWidth="2" />
        </g>
      );

    case 'layers':
    case 'layers-3':
      return (
        <g {...line} transform="translate(215 55)">
          <path d="M90 5 L175 50 L90 95 L5 50 Z" strokeWidth="2.5" />
          <path d="M15 80 L90 120 L165 80 M15 110 L90 150 L165 110" strokeWidth="2.5" />
          <circle cx="90" cy="50" r="6" fill={a} />
        </g>
      );

    case 'design':
      return (
        <g {...line} transform="translate(220 45)">
          <rect x="5" y="5" width="150" height="150" rx="12" strokeWidth="2.5" />
          <path d="M30 45 H130 M30 75 H100 M30 105 H120" strokeWidth="2" />
          <circle cx="125" cy="125" r="18" fill={a} fillOpacity="0.2" strokeWidth="2" />
        </g>
      );

    case 'palette':
      return (
        <g {...line} transform="translate(220 50)">
          <path d="M85 5 C35 5 5 40 5 85 C5 135 45 170 90 170 H105 C125 170 135 145 120 130 C105 115 115 100 135 100 C165 100 175 75 165 50 C150 20 120 5 85 5 Z" strokeWidth="2.5" />
          {[[45, 50], [85, 30], [125, 50], [50, 95], [95, 110]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="8" fill={a} fillOpacity={0.2 + i * 0.15} />
          ))}
        </g>
      );

    case 'diamond':
      return (
        <g {...line} transform="translate(230 55)">
          <path d="M10 45 L45 5 H125 L160 45 L85 155 Z" strokeWidth="2.5" />
          <path d="M10 45 H160 M45 5 L65 45 L85 155 L105 45 L125 5" strokeWidth="2" />
          <circle cx="85" cy="80" r="6" fill={a} />
        </g>
      );

    case 'crown':
      return (
        <g {...line} transform="translate(225 75)">
          <path d="M10 35 L50 75 L90 10 L130 75 L170 35 L150 130 H30 Z" strokeWidth="2.5" />
          <path d="M30 150 H150" strokeWidth="3" />
          {[[10, 35], [90, 10], [170, 35]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill={a} />
          ))}
        </g>
      );

    case 'sparkles':
      return (
        <g {...line} transform="translate(220 40)">
          <path d="M85 5 L100 55 L150 70 L100 85 L85 135 L70 85 L20 70 L70 55 Z" strokeWidth="2.5" />
          <path d="M155 120 L165 145 L190 155 L165 165 L155 190 L145 165 L120 155 L145 145 Z" strokeWidth="2" />
          <circle cx="35" cy="150" r="6" fill={a} />
        </g>
      );

    case 'ticket':
      return (
        <g {...line} transform="translate(220 65)">
          <path d="M5 20 H165 V65 C140 65 140 105 165 105 V150 H5 V105 C30 105 30 65 5 65 Z" strokeWidth="2.5" />
          <path d="M85 20 V150" strokeWidth="2" strokeDasharray="6 7" />
          <circle cx="45" cy="85" r="12" fill={a} fillOpacity="0.2" />
        </g>
      );

    case 'music':
      return (
        <g {...line} transform="translate(235 40)">
          <path d="M55 125 V25 L145 5 V105" strokeWidth="3" />
          <path d="M55 25 L145 5" strokeWidth="3" />
          <ellipse cx="35" cy="135" rx="22" ry="15" transform="rotate(-20 35 135)" fill={a} fillOpacity="0.2" />
          <ellipse cx="125" cy="115" rx="22" ry="15" transform="rotate(-20 125 115)" fill={a} fillOpacity="0.2" />
        </g>
      );

    case 'camera':
      return (
        <g {...line} transform="translate(220 65)">
          <rect x="5" y="30" width="165" height="110" rx="14" strokeWidth="2.5" />
          <path d="M45 30 L60 10 H110 L125 30" strokeWidth="2.5" />
          <circle cx="90" cy="85" r="35" strokeWidth="2.5" />
          <circle cx="90" cy="85" r="18" fill={a} fillOpacity="0.2" />
          <circle cx="145" cy="50" r="6" fill={a} />
        </g>
      );

    case 'megaphone':
    case 'broadcast':
      return (
        <g {...line} transform="translate(215 55)">
          <path d="M10 65 L135 15 V145 L10 95 Z" strokeWidth="2.5" />
          <path d="M35 95 L55 155 H85 L70 110 M135 45 H160 M135 115 H160" strokeWidth="2.5" />
          <path d="M160 25 L180 5 M165 80 H190 M160 135 L180 155" strokeWidth="2" />
        </g>
      );

    case 'earth':
      return (
        <g {...line} transform="translate(220 40)">
          <circle cx="80" cy="80" r="75" strokeWidth="2.5" />
          <path d="M25 45 L55 30 L75 45 L65 70 L85 85 L75 115 L50 130 L35 100 L15 85 Z M100 20 L125 35 L145 65 L125 85 L105 75 L90 50 Z M95 105 L120 100 L145 125 L130 145 L105 135 Z" strokeWidth="1.8" />
        </g>
      );

    case 'compass':
      return (
        <g {...line} transform="translate(225 45)">
          <circle cx="80" cy="80" r="75" strokeWidth="2.5" />
          <path d="M105 35 L90 90 L55 125 L70 70 Z" strokeWidth="2.5" />
          <path d="M80 5 V20 M80 140 V155 M5 80 H20 M140 80 H155" strokeWidth="2" />
          <circle cx="80" cy="80" r="6" fill={a} />
        </g>
      );

    case 'flag':
      return (
        <g {...line} transform="translate(245 40)">
          <path d="M25 5 V175" strokeWidth="3" />
          <path d="M25 15 H145 L125 55 L145 95 H25 Z" strokeWidth="2.5" />
          <circle cx="25" cy="5" r="6" fill={a} />
          <path d="M45 35 H110 M45 65 H125" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'government':
      return (
        <g {...line} transform="translate(210 45)">
          <path d="M10 55 L90 5 L170 55 Z" strokeWidth="2.5" />
          <path d="M10 160 H170 M0 175 H180" strokeWidth="2.5" />
          {[35, 70, 110, 145].map((x) => (
            <g key={x}>
              <path d={`M${x - 9} 65 V150 M${x + 9} 65 V150`} strokeWidth="2" />
              <path d={`M${x - 12} 65 H${x + 12} M${x - 12} 150 H${x + 12}`} strokeWidth="2" />
            </g>
          ))}
        </g>
      );

    case 'diplomacy':
      return (
        <g {...line} transform="translate(210 55)">
          <circle cx="45" cy="45" r="25" strokeWidth="2.5" />
          <circle cx="135" cy="45" r="25" strokeWidth="2.5" />
          <path d="M5 155 C5 100 25 85 45 85 C65 85 85 100 85 155 M95 155 C95 100 115 85 135 85 C155 85 175 100 175 155" strokeWidth="2.5" />
          <path d="M75 85 L90 105 L105 85 M90 105 V140" strokeWidth="2" />
        </g>
      );

    case 'book':
      return (
        <g {...line} transform="translate(215 50)">
          <path d="M10 25 C40 10 70 15 90 35 V160 C65 140 35 135 10 150 Z" strokeWidth="2.5" />
          <path d="M90 35 C110 15 140 10 170 25 V150 C145 135 115 140 90 160 Z" strokeWidth="2.5" />
          <path d="M25 55 H70 M25 80 H70 M110 55 H155 M110 80 H155" strokeWidth="2" strokeOpacity="0.5" />
        </g>
      );

    case 'certificate':
      return (
        <g {...line} transform="translate(225 40)">
          <rect x="5" y="5" width="145" height="130" rx="8" strokeWidth="2.5" />
          <path d="M30 35 H125 M30 60 H125 M30 85 H95" strokeWidth="2" />
          <circle cx="80" cy="115" r="16" fill={a} fillOpacity="0.2" />
          <path d="M68 130 L65 170 L80 158 L95 170 L92 130" strokeWidth="2" />
        </g>
      );

    case 'lightbulb':
      return (
        <g {...line} transform="translate(230 40)">
          <path d="M80 5 C35 5 15 45 35 80 C45 95 55 105 55 125 H105 C105 105 115 95 125 80 C145 45 125 5 80 5 Z" strokeWidth="2.5" />
          <path d="M55 140 H105 M60 155 H100 M70 170 H90" strokeWidth="2.5" />
          <path d="M80 -15 V-30 M10 25 L-5 15 M150 25 L165 15" strokeWidth="2" />
        </g>
      );

    case 'terminal':
    case 'code-2':
      return (
        <g {...line} transform="translate(205 55)">
          <rect x="0" y="0" width="180" height="120" rx="12" strokeWidth="2.5" />
          <path d="M0 30 H180" strokeWidth="1.5" strokeOpacity="0.5" />
          <path d="M25 55 L45 75 L25 95 M65 95 H105" strokeWidth="3" />
          <circle cx="18" cy="15" r="3" fill={a} />
          <circle cx="32" cy="15" r="3" fill={a} fillOpacity="0.5" />
        </g>
      );

    case 'monitor':
      return (
        <g {...line} transform="translate(205 45)">
          <rect x="0" y="0" width="180" height="120" rx="10" strokeWidth="2.5" />
          <path d="M90 120 V155 M50 155 H130 M65 35 L45 55 L65 75 M115 35 L135 55 L115 75 M100 30 L80 80" strokeWidth="2.5" />
          <circle cx="90" cy="95" r="5" fill={a} />
        </g>
      );

    default:
      return null;
  }
}

/** Small fictional platform mark used in the nav and on cards. */
export function SeriesMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg viewBox="0 0 24 32" className="h-[1.1em] w-auto" aria-hidden>
        <path d="M18 6c-1.8-1.8-4-2.6-6.5-2.6C7.6 3.4 5 5.6 5 9c0 7.6 14 4.6 14 11.6 0 3-2.8 5-6.4 5-3 0-5.4-1.2-7.2-3" fill="none" stroke="#e5132b" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="font-sans text-[0.62em] font-bold tracking-[0.36em] text-mist">SERIES</span>
    </span>
  );
}
