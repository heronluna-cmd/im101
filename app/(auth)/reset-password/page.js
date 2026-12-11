
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [validToken, setValidToken] = useState(false);
  const [checking, setChecking] = useState(true);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validate the reset token through the MySQL API.
  useEffect(() => {
    async function validateToken() {
      try {
        const params = new URLSearchParams(window.location.search);
        const receivedToken = params.get("token");

        if (!receivedToken) {
          setValidToken(false);
          setChecking(false);
          return;
        }

        setToken(receivedToken);

        const response = await fetch(
          `/api/reset-password?token=${encodeURIComponent(receivedToken)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.valid) {
          setValidToken(false);
          return;
        }

        setValidToken(true);
      } catch (error) {
        console.error("Token validation failed:", error);
        setValidToken(false);
      } finally {
        setChecking(false);
      }
    }

    validateToken();
  }, []);

  // Submit the new password to the server.
  async function handleResetPassword(e) {
    e.preventDefault();

    setError("");

    if (!password || !confirmPassword) {
      setError("Please complete both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setError("Your password must not exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message || "Unable to update your password. Please try again."
        );

        if (response.status === 400) {
          setValidToken(false);
        }

        return;
      }

      setValidToken(false);
      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Password reset request failed:", error);
      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4EBDD] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        {/* Eventique Brand */}
        <div className="text-center mb-8">
          <Link href="/login" className="inline-flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-[#4A211F] flex items-center justify-center shadow-md">
              <span className="text-[#C6A15B] text-3xl font-serif">
                E
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-serif font-bold tracking-wide text-[#4A211F]">
              EVENTIQUE
            </h1>

            <p className="text-xs tracking-[0.25em] uppercase text-[#89796D] mt-1">
              Rustic Luxury
            </p>
          </Link>
        </div>

        {/* Reset Password Card */}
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
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <path d="M12 15v2" />
            </svg>
          </div>

          <div className="text-center mb-7">
            <h2 className="text-2xl font-serif font-bold text-[#4A211F]">
              Reset Your Password
            </h2>

            <p className="text-sm text-[#89796D] mt-3 leading-relaxed">
              Choose a new password for your Eventique account.
              Make sure it is at least 8 characters long.
            </p>
          </div>

          {checking ? (
            <div className="text-center py-8">
              <p className="text-sm text-[#89796D]">
                Checking your reset link...
              </p>
            </div>
          ) : success ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-center">
                <p className="font-semibold text-green-800">
                  Password successfully updated!
                </p>

                <p className="text-sm text-green-700 mt-2">
                  You can now sign in using your new password.
                </p>
              </div>

              <Link
                href="/login"
                className="block w-full text-center rounded-xl bg-[#4A211F] hover:bg-[#6B382B] text-[#FFFDF8] font-semibold py-3.5 transition"
              >
                Back to Login
              </Link>
            </div>
          ) : !validToken ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-center">
                <p className="font-semibold text-red-700">
                  Invalid or Expired Link
                </p>

                <p className="text-sm text-red-600 mt-2">
                  This password reset link is invalid, expired, or has already
                  been used. Please request a new one.
                </p>
              </div>

              <Link
                href="/forgot-password"
                className="block w-full text-center rounded-xl bg-[#4A211F] hover:bg-[#6B382B] text-[#FFFDF8] font-semibold py-3.5 transition"
              >
                Request a New Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-5">

              {/* New Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#42332D] mb-2"
                >
                  New Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    disabled={loading}
                    className="w-full px-4 py-3 pr-14 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] text-[#42332D] placeholder:text-[#A99B8F] outline-none transition focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6B382B]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-[#42332D] mb-2"
                >
                  Confirm New Password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    disabled={loading}
                    className="w-full px-4 py-3 pr-14 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] text-[#42332D] placeholder:text-[#A99B8F] outline-none transition focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6B382B]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#4A211F] hover:bg-[#6B382B] disabled:opacity-60 text-[#FFFDF8] font-semibold py-3.5 transition duration-200 shadow-sm"
              >
                {loading ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          )}

          {!success && (
            <div className="mt-7 text-center">
              <Link
                href="/login"
                className="text-sm font-semibold text-[#6B382B] hover:text-[#4A211F] transition"
              >
                ← Back to Login
              </Link>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-[#89796D] mt-6">
          © {new Date().getFullYear()} Eventique. All rights reserved.
        </p>
      </div>
    </main>
  );
}
