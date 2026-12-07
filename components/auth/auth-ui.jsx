"use client";

/* Shared UI for login and signup (responsive: phone + desktop) */

/* ---------- Icons ---------- */
export const UserIcon = () => (
  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
  </svg>
);

export const MailIcon = () => (
  <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PhoneIcon = () => (
  <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <path
      d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LockIcon = () => (
  <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 118 0v3" strokeLinecap="round" />
  </svg>
);

export const EyeIcon = ({ off }) => (
  <svg className="h-5 w-5 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" strokeLinecap="round" />}
  </svg>
);

export const LogoIcon = ({ className = "h-11 w-11" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <rect x="4" y="9" width="36" height="31" rx="5" fill="#5B2FC9" />
    <rect x="4" y="9" width="36" height="9" rx="5" fill="#7A4DE0" />
    <rect x="12" y="4" width="4" height="10" rx="2" fill="#E9A6D8" />
    <rect x="28" y="4" width="4" height="10" rx="2" fill="#E9A6D8" />
    <path
      d="M22 22l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"
      fill="none"
      stroke="#fff"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="38" cy="38" r="7" fill="#3B2A8F" />
    <path d="M34.5 38l2.5 2.5 4-4.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CalendarIllustration = ({ className = "h-40" }) => (
  <svg viewBox="0 0 260 170" className={`mx-auto w-auto ${className}`} fill="none">
    <ellipse cx="130" cy="95" rx="105" ry="68" fill="#E4D2F7" />
    <rect x="60" y="30" width="140" height="110" rx="10" fill="#fff" stroke="#C8B0EE" strokeWidth="2" />
    <rect x="60" y="30" width="140" height="26" rx="10" fill="#6B3FC9" />
    {[80, 105, 130, 155, 180].map((x) => (
      <rect key={x} x={x - 3} y="22" width="6" height="18" rx="3" fill="#3B2A8F" />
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
          fill={(c + r) % 4 === 0 ? "#A98BE6" : "#F0E8FB"}
        />
      ))
    )}
    <circle cx="190" cy="130" r="12" fill="#7A4DE0" />
    <path d="M184 130l4 4 8-9" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Input field ---------- */
export function Field({ label, icon, error, right, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-gray-900">{label}</label>
      <div
        className={`flex items-center gap-3 rounded-lg border bg-white px-3 py-2.5 focus-within:ring-2 focus-within:ring-violet-500 lg:py-3 ${
          error ? "border-red-400" : "border-gray-300"
        }`}
      >
        {icon}
        <input
          {...props}
          className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none"
        />
        {right}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

/* ---------- Layout ----------
   Phone: one column, lavender background, logo at the top
   Desktop: split-screen (left: branding panel, right: form)
*/
export function AuthLayout({ children, illustration = false }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* LEFT: branding panel (desktop only) */}
      <aside className="hidden flex-col items-center justify-center gap-8 bg-gradient-to-br from-violet-950 via-purple-800 to-fuchsia-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-white p-2 shadow-lg">
            <LogoIcon className="h-14 w-14" />
          </div>
          <p className="text-2xl font-bold leading-tight">
            Event Management
            <br />
            and Reservation System
          </p>
        </div>

        <CalendarIllustration className="h-72" />

        <p className="max-w-sm text-center text-lg text-white/85">
          Plan. Manage. Reserve. Celebrate.
        </p>
      </aside>

      {/* RIGHT: form */}
      <main className="flex min-h-screen items-center justify-center bg-purple-100 px-6 py-10">
        <div className="w-full max-w-md">
          {/* Logo (phone only) */}
          <div className="mb-4 flex items-center justify-center gap-2 lg:hidden">
            <LogoIcon />
            <p className="text-sm font-semibold leading-tight text-violet-800">
              Event Management
              <br />
              and Reservation System
            </p>
          </div>

          {/* Illustration (phone only, if requested by the page) */}
          {illustration && (
            <div className="lg:hidden">
              <CalendarIllustration />
              <hr className="mx-auto my-4 w-4/5 border-violet-700" />
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  );
}