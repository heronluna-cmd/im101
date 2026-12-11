"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const REDIRECT_AFTER_MS = 3500;
const REDIRECT_TO = "/login";

/* ---------- Eventique Wordmark ---------- */
const Wordmark = () => (
  <div className="rounded-full border border-[#C6A15B]/60 bg-[#4A211F]/40 px-6 py-2 text-xs font-bold uppercase tracking-[0.35em] text-[#E7C98A] backdrop-blur-sm">
    Eventique Hall
  </div>
);

/* ---------- Stage Light Columns ---------- */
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

/* ---------- Crowd Silhouette ---------- */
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
      fill="#170B09"
    >
      {CROWD.map((p, i) => {
        const headY = 140 - p.h - 22;

        return (
          <g key={i}>
            <circle cx={p.x} cy={headY} r="9" />

            <rect
              x={p.x - 11}
              y={headY + 8}
              width="22"
              height={p.h + 20}
              rx="9"
            />

            {p.armUp && (
              <path
                d={`M${p.x + 6} ${headY + 18} L${p.x + 18 + p.lean} ${headY - 18}`}
                stroke="#170B09"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}

            <path
              d={`M${p.x - 6} ${headY + 18} L${p.x - 18 + p.lean} ${headY - 8}`}
              stroke="#170B09"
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

/* ---------- Loading Spinner ---------- */
function Spinner() {
  const dots = 12;

  return (
    <div
      className="relative h-12 w-12 animate-spin"
      style={{ animationDuration: "1.2s" }}
    >
      {Array.from({ length: dots }).map((_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 h-2 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C6A15B]"
          style={{
            transform: `rotate(${i * (360 / dots)}deg) translateY(-18px)`,
            opacity: 0.15 + (i / dots) * 0.85,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Homepage ---------- */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => {
      router.push(REDIRECT_TO);
    }, REDIRECT_AFTER_MS);

    return () => clearTimeout(t);
  }, [router]);

  return (
    <div
      className="relative flex h-screen min-h-[560px] w-full flex-col items-center overflow-hidden text-[#FFFDF8]"
      style={{
        background:
          "radial-gradient(ellipse at 50% 72%, #8A5A35 0%, #6B382B 24%, #4A211F 55%, #21100F 100%)",
      }}
    >
      {/* Decorative Gold Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-[30%] h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: "rgba(198, 161, 91, 0.12)",
        }}
      />

      {/* Title Block */}
      <div className="relative z-10 mt-[16vh] flex flex-col items-center px-6 text-center">
        <Wordmark />

        <div className="mt-4 h-[2px] w-20 rounded-full bg-[#C6A15B]" />

        <p className="mt-3 text-xs tracking-wide text-[#F0DEC0] sm:text-base">
          Plan. Manage. Reserve. Celebrate.
        </p>

        <h1 className="mt-5 text-2xl font-extrabold leading-tight text-[#FFFDF8] sm:text-4xl lg:text-5xl">
          Event Management
          <br />
          and Reservation System
        </h1>
      </div>

      {/* Stage Lights */}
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
                className="rounded-full bg-[#F5D99A]"
                style={{
                  width: 11 - i * 0.6,
                  height: 11 - i * 0.6,
                  opacity: 1 - i * 0.08,
                  boxShadow: "0 0 12px 4px rgba(198,161,91,0.65)",
                }}
              />
            ))}
          </div>
        ))}

        <div
          className="absolute bottom-[-30px] left-1/2 h-24 w-56 -translate-x-1/2 rounded-full md:w-96"
          style={{
            background:
              "radial-gradient(closest-side, rgba(245,217,154,0.65), transparent)",
          }}
        />
      </div>

      {/* Crowd */}
      <Crowd />

      {/* Loading */}
      <div className="absolute bottom-10 z-10 flex flex-col items-center gap-2">
        <Spinner />

        <p className="text-xs font-medium tracking-widest text-[#F0DEC0]">
          LOADING...
        </p>
      </div>
    </div>
  );
}
