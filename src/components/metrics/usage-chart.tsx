'use client';

import { useState } from 'react';

export type Point = { label: string; cpu: number; memory: number };

const SERIES = [
  { key: 'cpu', name: 'Processeur', color: '#2a78d6' },
  { key: 'memory', name: 'Mémoire', color: '#eb6834' },
] as const;

const W = 800;
const H = 220;

/** Courbes CPU et mémoire sur un même axe 0–100 %, du plus ancien au plus récent. */
export function UsageChart({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const last = points.length - 1;
  const x = (i: number) => (last === 0 ? W / 2 : (i / last) * W);
  const y = (v: number) => H - (Math.min(100, v) / 100) * H;
  const shown = active ?? last;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="h-0.5 w-4" style={{ background: s.color }} />
            {s.name}
            <strong className="tabular-nums">{Math.round(points[shown][s.key])} %</strong>
          </span>
        ))}
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">{points[shown].label}</span>
      </div>
      <div className="flex gap-2">
        <div className="flex h-56 flex-col justify-between text-right text-xs tabular-nums text-muted-foreground" aria-hidden>
          <span>100 %</span>
          <span>50 %</span>
          <span>0 %</span>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-56 min-w-0 flex-1 touch-pan-y overflow-visible"
          role="img"
          aria-label="Évolution du processeur et de la mémoire ; détail dans le tableau ci-dessous"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setActive(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))));
          }}
          onPointerLeave={() => setActive(null)}
        >
          {[0, H / 2, H].map((g) => (
            <line key={g} x1="0" x2={W} y1={g} y2={g} stroke="#e2e8f0" vectorEffect="non-scaling-stroke" />
          ))}
          {active !== null && <line x1={x(active)} x2={x(active)} y1="0" y2={H} stroke="#94a3b8" vectorEffect="non-scaling-stroke" />}
          {SERIES.map((s) => (
            <polyline
              key={s.key}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              points={points.map((p, i) => `${x(i)},${y(p[s.key])}`).join(' ')}
            />
          ))}
        </svg>
      </div>
      <div className="mt-1 flex justify-between pl-10 text-xs tabular-nums text-muted-foreground" aria-hidden>
        <span>{points[0].label}</span>
        <span>{points[last].label}</span>
      </div>
    </div>
  );
}
