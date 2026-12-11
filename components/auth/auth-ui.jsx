
"use client";

/* Shared UI for Login and Register */

/* ---------- Icons ---------- */
export const UserIcon = () => (
  <svg className="h-5 w-5 text-[#A17B43]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
  </svg>
);

export const MailIcon = () => (
  <svg className="h-5 w-5 text-[#A17B43]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PhoneIcon = () => (
  <svg className="h-5 w-5 text-[#A17B43]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <path
      d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LockIcon = () => (
  <svg className="h-5 w-5 text-[#A17B43]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 118 0v3" strokeLinecap="round" />
  </svg>
);

export const EyeIcon = ({ off }) => (
  <svg className="h-5 w-5 text-[#89796D]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" strokeLinecap="round" />}
  </svg>
);

/* ---------- Eventique Logo ---------- */
export const LogoIcon = ({ className = "h-11 w-11" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <rect x="4" y="9" width="36" height="31" rx="5" fill="#4A211F" />
    <rect x="4" y="9" width="36" height="9" rx="5" fill="#6B382B" />
    <rect x="12" y="4" width="4" height="10" rx="2" fill="#C6A15B" />
    <rect x="28" y="4" width="4" height="10" rx="2" fill="#C6A15B" />
    <path
      d="M22 22l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"
      fill="none"
      stroke="#FFFDF8"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="38" cy="38" r="7" fill="#C6A15B" />
    <path d="M34.5 38l2.5 2.5 4-4.5" stroke="#4A211F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Calendar Illustration ---------- */
export const CalendarIllustration = ({ className = "h-40" }) => (
  <svg viewBox="0 0 260 170" className={`mx-auto w-auto ${className}`} fill="none">
    <ellipse cx="130" cy="95" rx="105" ry="68" fill="#6B382B" opacity="0.35" />

    <rect x="60" y="30" width="140" height="110" rx="10" fill="#FFFDF8" stroke="#C6A15B" strokeWidth="2" />
    <rect x="60" y="30" width="140" height="26" rx="10" fill="#4A211F" />

    {[80, 105, 130, 155, 180].map((x) => (
      <rect key={x} x={x - 3} y="22" width="6" height="18" rx="3" fill="#C6A15B" />
    ))}

    {[0, 1, 2, 3, 4].map((c) =>
      [0, 1, 2].map((r) => (
        <rect
          key={`${c}-${r}`}
          x={74 + c * 24}
          y={68 + r * 22}
          width="16"
          height="14"
          rx="3"
          fill={(c + r) % 4 === 0 ? "#C6A15B" : "#EDE3D5"}
        />
      ))
    )}

    <circle cx="190" cy="130" r="12" fill="#C6A15B" />
    <path d="M184 130l4 4 8-9" stroke="#4A211F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Input Field ---------- */
export function Field({ label, icon, error, right, id, ...props }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-bold text-[#42332D]"
      >
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-xl border bg-[#FFFDF8] px-3 py-3 transition focus-within:ring-2 focus-within:ring-[#C6A15B]/20 lg:py-3.5 ${
          error
            ? "border-red-400 focus-within:border-red-400"
            : "border-[#E5D8C8] focus-within:border-[#C6A15B]"
        }`}
      >
        {icon}

        <input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#B2A397]"
        />

        {right}
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Authentication Layout ---------- */
export function AuthLayout({ children, illustration = false }) {
  return (
    <div className="min-h-screen bg-[#F4EBDD] lg:grid lg:grid-cols-2">

      {/* LEFT: BRANDING PANEL */}
      <aside className="relative hidden flex-col items-center justify-center gap-8 overflow-hidden bg-gradient-to-br from-[#6B382B] via-[#4A211F] to-[#291311] p-12 text-[#FFFDF8] lg:flex">

        {/* Decorative Circles */}
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-[#C6A15B]/20" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-[#C6A15B]/20" />

        <div className="relative z-10 flex items-center gap-4">
          <div className="rounded-2xl border border-[#C6A15B]/40 bg-[#FFFDF8] p-2 shadow-lg">
            <LogoIcon className="h-14 w-14" />
          </div>

          <p className="text-2xl font-extrabold leading-tight">
            Event Management
            <br />
            and Reservation System
          </p>
        </div>

        <div className="relative z-10">
          <CalendarIllustration className="h-72" />
        </div>

        <div className="relative z-10 text-center">
          <p className="max-w-sm text-lg font-medium text-[#E8D4B1]">
            Plan. Manage. Reserve. Celebrate.
          </p>

          <div className="mx-auto mt-5 h-[2px] w-20 rounded-full bg-[#C6A15B]" />
        </div>
      </aside>

      {/* RIGHT: FORM AREA */}
      <main className="flex min-h-screen items-center justify-center bg-[#F4EBDD] px-6 py-10">
        <div className="w-full max-w-md">

          {/* MOBILE LOGO */}
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#4A211F] text-[#C6A15B] shadow-md">
              <LogoIcon className="h-9 w-9" />
            </span>

            <p className="text-sm font-extrabold leading-tight text-[#4A211F]">
              Event Management
              <br />
              and Reservation System
            </p>
          </div>

          {/* MOBILE ILLUSTRATION */}
          {illustration && (
            <div className="lg:hidden">
              <CalendarIllustration className="h-36" />
              <div className="mx-auto my-4 h-px w-4/5 bg-[#C6A15B]/50" />
            </div>
          )}

          {children}

          <p className="mt-8 text-center text-[11px] tracking-wide text-[#A89A8D]">
            © {new Date().getFullYear()} Eventique. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
