"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const REDIRECT_AFTER_MS = 3500; // Change this value to adjust the loading duration
const REDIRECT_TO = "/login";

/* ---------- Logo ---------- */
const LogoIcon = () => (
  <svg className="h-28 w-28 lg:h-36 lg:w-36" viewBox="0 0 96 96" fill="none">
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A55D8" />
        <stop offset="1" stopColor="#3F4FC4" />
      </linearGradient>
    </defs>
    <rect x="8" y="18" width="72" height="62" rx="9" fill="url(#logoGrad)" />
    <rect x="22" y="8" width="8" height="20" rx="4" fill="#B79BEA" />
    <rect x="58" y="8" width="8" height="20" rx="4" fill="#B79BEA" />
    <path
      d="M44 38l4.8 9.8 10.8 1.5-7.8 7.6 1.9 10.7L44 62.4l-9.7 5.2 1.9-10.7-7.8-7.6 10.8-1.5z"
      fill="none"
      stroke="#fff"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <circle cx="76" cy="76" r="15" fill="#3B4BB8" stroke="#6B5BD0" strokeWidth="2" />
    <path d="M68.5 76l5.5 5.5 9-10" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Stage light columns (% of width) ---------- */
const LIGHT_COLUMNS = [
  { x: 6, n: 2 },
  { x: 14, n: 3 },
  { x: 24, n: 4 },
  { x: 36, n: 5 },
  { x: 50, n: 6 },
  { x: 64, n: 5 },
  { x: 76, n: 4 },
  { x: 86, n: 3 },
  { x: 94, n: 2 },
];

/* ---------- Crowd silhouette (wide viewBox to prevent stretching on desktop) ---------- */
const CROWD = Array.from({ length: 64 }, (_, i) => ({
  x: 12 + i * 25 + ((i * 7) % 9),
  h: 40 + ((i * 13) % 28),
  armUp: i % 3 !== 1,
  lean: ((i * 5) % 7) - 3,
}));

function Crowd() {
  return (
    <svg
      viewBox="0 0 1600 140"
      preserveAspectRatio="xMidYMax slice"
      className="absolute bottom-0 left-0 h-44 w-full md:h-56"
      fill="#050008"
    >
      {CROWD.map((p, i) => {
        const headY = 140 - p.h - 22;
        return (
          <g key={i}>
            <circle cx={p.x} cy={headY} r="9" />
            <rect x={p.x - 11} y={headY + 8} width="22" height={p.h + 20} rx="9" />
            {p.armUp && (
              <path
                d={`M${p.x + 6} ${headY + 18} L${p.x + 18 + p.lean} ${headY - 18}`}
                stroke="#050008"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}
            <path
              d={`M${p.x - 6} ${headY + 18} L${p.x - 18 + p.lean} ${headY - 8}`}
              stroke="#050008"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <rect x="0" y="118" width="1600" height="22" />
    </svg>
  );
}

/* ---------- Spinner ---------- */
function Spinner() {
  const dots = 12;
  return (
    <div className="relative h-12 w-12 animate-spin" style={{ animationDuration: "1.2s" }}>
      {Array.from({ length: dots }).map((_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 h-2 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          style={{
            transform: `rotate(${i * (360 / dots)}deg) translateY(-18px)`,
            opacity: 0.15 + (i / dots) * 0.85,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Page ---------- */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.push(REDIRECT_TO), REDIRECT_AFTER_MS);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div
      className="relative flex h-screen min-h-[560px] w-full flex-col items-center overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(ellipse at 50% 72%, #d63bd0 0%, #8a1fa8 25%, #4a0f6e 55%, #1c0233 100%)",
      }}
    >
      {/* Title block */}
      <div className="mt-[16vh] flex flex-col items-center px-6 text-center">
        <LogoIcon />
        <h1 className="mt-5 text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
          Event Management
          <br />
          and Reservation System
        </h1>
        <p className="mt-3 text-xs text-white/80 sm:text-base">Plan. Manage. Reserve. Celebrate.</p>
      </div>

      {/* Stage lights */}
      <div className="pointer-events-none absolute inset-x-0 bottom-40 h-56 md:bottom-52">
        {LIGHT_COLUMNS.map((col) => (
          <div
            key={col.x}
            className="absolute bottom-0 flex -translate-x-1/2 flex-col-reverse items-center gap-2"
            style={{ left: `${col.x}%` }}
          >
            {Array.from({ length: col.n }).map((_, i) => (
              <span
                key={i}
                className="rounded-full bg-white"
                style={{
                  width: 11 - i * 0.6,
                  height: 11 - i * 0.6,
                  opacity: 1 - i * 0.08,
                  boxShadow: "0 0 12px 4px rgba(255,200,255,0.75)",
                }}
              />
            ))}
          </div>
        ))}
        <div
          className="absolute bottom-[-30px] left-1/2 h-24 w-56 -translate-x-1/2 rounded-full md:w-96"
          style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.85), transparent)" }}
        />
      </div>

      <Crowd />

      {/* Loading */}
      <div className="absolute bottom-10 flex flex-col items-center gap-2">
        <Spinner />
        <p className="text-xs text-white/90">Loading...</p>
      </div>
    </div>
  );
}