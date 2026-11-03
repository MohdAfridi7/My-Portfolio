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
  const line = { fill: 'none', stroke: a, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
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
          <path
            d="M76 8 L88 8 L92 26 L106 32 L122 22 L130 30 L120 46 L126 60 L144 64 V76 V88 L126 92 L120 106 L130 122 L122 130 L106 120 L92 126 L88 144 H64 L60 126 L46 120 L30 130 L22 122 L32 106 L26 92 L8 88 V64 L26 60 L32 46 L22 30 L30 22 L46 32 L60 26 L64 8 Z"
            strokeWidth="2.2"
            strokeOpacity="0.85"
          />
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
