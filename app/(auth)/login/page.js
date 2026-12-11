
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { login } from "@/lib/auth";

function CalendarIllustration() {
  const squares = [
    [0, 0, true],
    [1, 0, false],
    [2, 0, false],
    [3, 0, false],
    [4, 0, true],
    [0, 1, false],
    [1, 1, false],
    [2, 1, false],
    [3, 1, true],
    [4, 1, false],
    [0, 2, false],
    [1, 2, false],
    [2, 2, true],
    [3, 2, false],
    [4, 2, false],
  ];

  return (
    <svg
      viewBox="0 0 460 320"
      className="w-full max-w-md"
      aria-hidden="true"
    >
      <ellipse cx="230" cy="175" rx="225" ry="135" fill="#6B382B" opacity="0.35" />

      <rect
        x="100"
        y="45"
        width="250"
        height="215"
        rx="24"
        fill="#FFFDF8"
        stroke="#C6A15B"
        strokeWidth="3"
      />

      <path
        d="M100 69a24 24 0 0124-24h202a24 24 0 0124 24v32H100z"
        fill="#4A211F"
      />

      {[130, 175, 220, 265, 310].map((x) => (
        <rect
          key={x}
          x={x - 6}
          y="22"
          width="12"
          height="36"
          rx="6"
          fill="#C6A15B"
        />
      ))}

      {squares.map(([col, row, dark]) => (
        <rect
          key={col + "-" + row}
          x={122 + col * 44}
          y={120 + row * 44}
          width="32"
          height="32"
          rx="8"
          fill={dark ? "#C6A15B" : "#EDE3D5"}
        />
      ))}

      <circle cx="330" cy="238" r="27" fill="#C6A15B" />

      <path
        d="M317 238l9 9 17-19"
        fill="none"
        stroke="#4A211F"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    if (isSubmitting) return;

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const result = await login(email, password);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#F4EBDD] lg:grid-cols-2">

      {/* LEFT: BRAND PANEL */}
      <section className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#6B382B] via-[#4A211F] to-[#291311] px-10 text-[#FFFDF8] lg:flex">

        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-[#C6A15B]/20" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-[#C6A15B]/20" />

        <div className="relative z-10 flex items-center gap-4">
          <span className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#C6A15B]/50 bg-[#FFFDF8] text-[#4A211F] shadow-xl">
            <Icon name="calendar" className="h-11 w-11" />
          </span>

          <h2 className="text-3xl font-extrabold leading-tight">
            Event Management
            <br />
            and Reservation System
          </h2>
        </div>

        <div className="relative z-10 mt-12 flex w-full justify-center">
          <CalendarIllustration />
        </div>

        <p className="relative z-10 mt-10 text-xl font-medium tracking-wide text-[#E8D4B1]">
          Plan. Manage. Reserve. Celebrate.
        </p>

        <div className="relative z-10 mt-5 h-[2px] w-20 rounded-full bg-[#C6A15B]" />
      </section>

      {/* RIGHT: LOGIN FORM */}
      <section className="flex items-center justify-center bg-[#F4EBDD] px-6 py-10">

        <div className="w-full max-w-md">

          {/* LOGO - MOBILE ONLY */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#4A211F] text-[#C6A15B] shadow-md">
              <Icon name="calendar" className="h-7 w-7" />
            </span>

            <p className="text-left text-xs font-extrabold leading-tight text-[#4A211F]">
              Event Management
              <br />
              and Reservation System
            </p>
          </div>

          {/* HEADING */}
          <div className="text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A17B43]">
              Welcome to Eventique
            </p>

            <h1 className="text-3xl font-extrabold text-[#4A211F] md:text-4xl">
              Welcome Back!
            </h1>

            <p className="mt-2 text-sm text-[#89796D]">
              Login to manage events and reservations.
            </p>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="mt-8 space-y-5">

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-[#42332D]"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3.5 transition focus-within:border-[#C6A15B] focus-within:ring-2 focus-within:ring-[#C6A15B]/20">
                <Icon name="mail" className="h-5 w-5 text-[#A17B43]" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#B2A397]"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-[#42332D]"
              >
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3.5 transition focus-within:border-[#C6A15B] focus-within:ring-2 focus-within:ring-[#C6A15B]/20">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-[#A17B43]"
                  aria-hidden="true"
                >
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 118 0v3" />
                </svg>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#B2A397]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-[#89796D] transition hover:text-[#4A211F]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </div>

              <div className="mt-2 text-right">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#6B382B] transition hover:text-[#A17B43] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#4A211F] py-4 text-base font-bold text-[#FFFDF8] shadow-md transition duration-200 hover:bg-[#6B382B] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* EVENTIQUE ACCOUNT FEATURES */}
          <div className="mt-7 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-sm">

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4A211F]">
                <Icon
                  name="shield-check"
                  className="h-6 w-6 text-[#C6A15B]"
                />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#4A211F]">
                  Your Eventique Account
                </h3>
                <p className="mt-1 text-xs text-[#89796D]">
                  Everything you need in one place.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">

              <div className="flex min-h-[100px] flex-col justify-center gap-2 rounded-xl border border-[#E5D8C8] bg-[#F8F1E6] p-3 transition hover:border-[#C6A15B]">
                <Icon name="calendar-check" className="h-5 w-5 text-[#A17B43]" />
                <div>
                  <p className="text-xs font-bold text-[#4A211F]">
                    Event Calendar
                  </p>
                  <p className="mt-1 text-[10px] text-[#89796D]">
                    Organize your events
                  </p>
                </div>
              </div>

              <div className="flex min-h-[100px] flex-col justify-center gap-2 rounded-xl border border-[#E5D8C8] bg-[#F8F1E6] p-3 transition hover:border-[#C6A15B]">
                <Icon name="clipboard-list" className="h-5 w-5 text-[#A17B43]" />
                <div>
                  <p className="text-xs font-bold text-[#4A211F]">
                    Booking Management
                  </p>
                  <p className="mt-1 text-[10px] text-[#89796D]">
                    Track your bookings
                  </p>
                </div>
              </div>

              <div className="flex min-h-[100px] flex-col justify-center gap-2 rounded-xl border border-[#E5D8C8] bg-[#F8F1E6] p-3 transition hover:border-[#C6A15B]">
                <Icon name="key-round" className="h-5 w-5 text-[#A17B43]" />
                <div>
                  <p className="text-xs font-bold text-[#4A211F]">
                    Password Recovery
                  </p>
                  <p className="mt-1 text-[10px] text-[#89796D]">
                    Recover account access
                  </p>
                </div>
              </div>

              <div className="flex min-h-[100px] flex-col justify-center gap-2 rounded-xl border border-[#E5D8C8] bg-[#F8F1E6] p-3 transition hover:border-[#C6A15B]">
                <Icon name="calendar-days" className="h-5 w-5 text-[#A17B43]" />
                <div>
                  <p className="text-xs font-bold text-[#4A211F]">
                    Reservation Access
                  </p>
                  <p className="mt-1 text-[10px] text-[#89796D]">
                    Manage reservations
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* SIGN UP LINK */}
          <p className="mt-7 text-center text-sm text-[#89796D]">
            {"You don't have an account? "}
            <Link
              href="/register"
              className="font-bold text-[#6B382B] transition hover:text-[#A17B43] hover:underline"
            >
              Sign Up
            </Link>
          </p>

          <p className="mt-8 text-center text-[11px] tracking-wide text-[#A89A8D]">
            © {new Date().getFullYear()} Eventique. All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
}
