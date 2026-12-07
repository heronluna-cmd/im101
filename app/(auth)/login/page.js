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
      <ellipse cx="230" cy="175" rx="225" ry="135" fill="#e4d4f6" />

      {/* CALENDAR BODY */}
      <rect
        x="100"
        y="45"
        width="250"
        height="215"
        rx="24"
        fill="#ffffff"
        stroke="#c9b6ee"
        strokeWidth="3"
      />
      <path
        d="M100 69a24 24 0 0124-24h202a24 24 0 0124 24v32H100z"
        fill="#6b46c1"
      />

      {/* RINGS */}
      {[130, 175, 220, 265, 310].map((x) => (
        <rect
          key={x}
          x={x - 6}
          y="22"
          width="12"
          height="36"
          rx="6"
          fill="#3b2a85"
        />
      ))}

      {/* DAY SQUARES */}
      {squares.map(([col, row, dark]) => (
        <rect
          key={col + "-" + row}
          x={122 + col * 44}
          y={120 + row * 44}
          width="32"
          height="32"
          rx="8"
          fill={dark ? "#a78bdc" : "#f1e8fb"}
        />
      ))}

      {/* CHECK BADGE */}
      <circle cx="330" cy="238" r="27" fill="#7c4dde" />
      <path
        d="M317 238l9 9 17-19"
        fill="none"
        stroke="#ffffff"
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

  function handleLogin(e) {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    // Use login() from lib/auth.js
    const result = login(email, password);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError("");
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* LEFT: BRAND PANEL */}
      <section className="hidden flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-purple-800 to-fuchsia-700 px-10 text-white lg:flex">
        <div className="flex items-center gap-4">
          <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-indigo-700 shadow-lg">
            <Icon name="calendar" className="h-11 w-11" />
          </span>
          <h2 className="text-3xl font-extrabold leading-tight">
            Event Management
            <br />
            and Reservation System
          </h2>
        </div>

        <div className="mt-12 flex w-full justify-center">
          <CalendarIllustration />
        </div>

        <p className="mt-10 text-xl text-purple-100">
          Plan. Manage. Reserve. Celebrate.
        </p>
      </section>

      {/* RIGHT: LOGIN FORM */}
      <section className="flex items-center justify-center bg-purple-100 px-6 py-10">
        <div className="w-full max-w-md">
          {/* LOGO (MOBILE ONLY) */}
          <div className="mb-6 flex items-center justify-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <Icon name="calendar" className="h-6 w-6" />
            </span>
            <p className="text-left text-xs font-bold leading-tight text-indigo-800">
              Event Management
              <br />
              and Reservation System
            </p>
          </div>

          <h1 className="text-center text-3xl font-extrabold text-gray-900 md:text-4xl">
            Welcome Back!
          </h1>
          <p className="mt-2 text-center text-sm text-gray-500">
            Login to manage events and reservations.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-gray-900"
              >
                Email Address
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3.5 focus-within:border-indigo-500">
                <Icon name="mail" className="h-5 w-5 text-gray-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-transparent text-sm text-black outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-gray-900"
              >
                Password
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3.5 focus-within:border-indigo-500">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-gray-500"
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
                  className="w-full bg-transparent text-sm text-black outline-none placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-gray-500 hover:text-indigo-700"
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
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-700 py-4 text-base font-bold text-white shadow-md hover:bg-indigo-800"
            >
              Login
            </button>
          </form>

          {/* DIVIDER */}
          <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-300" />
            or continue with
            <span className="h-px flex-1 bg-gray-300" />
          </div>

          {/* SOCIAL BUTTONS (for display only) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            >
              <span className="text-lg font-extrabold text-blue-500">G</span>
              Google
            </button>

            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white">
                f
              </span>
              Facebook
            </button>
          </div>

          {/* SIGN UP LINK */}
          <p className="mt-6 text-center text-sm text-gray-500">
            {"You don't have an account? "}
            <Link
              href="/register"
              className="font-bold text-indigo-700 hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}