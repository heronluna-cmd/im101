"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message || "Unable to process your request. Please try again."
        );
        return;
      }

      setMessage(
        "If an account exists with that email, a password reset link will be sent. Please check your inbox and spam folder."
      );

      setEmail("");
    } catch (error) {
      console.error("Forgot password request failed:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EBDD] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        {/* Logo and brand */}
        <div className="mb-8 text-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center"
            aria-label="Go to login"
          >
            <Image
              src="/30.jpg"
              alt="Eventique Hall"
              width={220}
              height={110}
              priority
              className="h-auto w-[220px] object-contain"
            />
          </Link>
        </div>

        {/* Forgot password card */}
        <div className="bg-[#FFFDF8] border border-[#E5D8C8] rounded-2xl shadow-lg p-7 sm:p-9">
          <div className="w-14 h-14 rounded-full bg-[#F4EBDD] flex items-center justify-center mx-auto mb-5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4A211F"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>

          <div className="text-center mb-7">
            <h2 className="text-2xl font-serif font-bold text-[#4A211F]">
              Forgot Password?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#89796D]">
              Don&apos;t worry! Enter the email address associated with your
              Eventique account and we&apos;ll help you reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-[#42332D] mb-2"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] text-[#42332D] placeholder:text-[#A99B8F] outline-none transition focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20 disabled:opacity-60"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#4A211F] hover:bg-[#6B382B] disabled:opacity-60 text-[#FFFDF8] font-semibold py-3.5 transition duration-200 shadow-sm"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-7 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#6B382B] hover:text-[#4A211F] transition"
            >
              ← Back to Login
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-[#89796D] mt-6">
          © {new Date().getFullYear()} Eventique. All rights reserved.
        </p>
      </div>
    </main>
  );
}
