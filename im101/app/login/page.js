
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleLogin(e) {
    e.preventDefault();
    setMessage("");

    try {
      const users = JSON.parse(
        localStorage.getItem("amariUsers") || "[]"
      );

      const account = users.find(
        (user) =>
          user.username.toLowerCase() === username.trim().toLowerCase() &&
          user.password === password
      );

      if (!account) {
        setMessage("Invalid username or password.");
        return;
      }

      // SAVE CURRENT USER
      localStorage.setItem(
        "amariCurrentUser",
        JSON.stringify({
          username: account.username,
          fullName: account.fullName,
          role: account.role,
        })
      );

      // GO TO DASHBOARD
      router.push("/dashboard");

    } catch (error) {
      console.error("Login error:", error);
      setMessage("Unable to login. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">

      <div className="w-full max-w-[320px] rounded-lg border border-[#e2eee2] bg-[#f1faf0] px-5 py-5 shadow-sm">

        {/* LOGO */}
        <div className="mb-3 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-300 to-pink-300">
            <span className="text-2xl">🍦</span>
          </div>
        </div>

        {/* TITLE */}
        <div className="mb-5 text-center">
          <h1 className="text-base font-bold text-[#173c80]">
            {"Amari's Scoops & Savors"}
          </h1>

          <p className="mt-1 text-[11px] text-gray-500">
            Sign in to access the system
          </p>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin}>

          <div className="mb-3">
            <label className="mb-1 block text-[11px] text-gray-700">
              Username
            </label>

            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-[11px] text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#153d91] py-2 text-[11px] font-semibold text-white transition hover:bg-[#102f70]"
          >
            Sign In
          </button>

          {message && (
            <p className="mt-3 text-center text-[10px] text-red-600">
              {message}
            </p>
          )}

        </form>

        {/* REGISTER LINK */}
        <div className="mt-5 text-center">
         <p className="text-[11px] text-gray-500">
        {"Don't have an account?"}
            </p>

          <Link
            href="/register"
            className="mt-1 inline-block text-[11px] font-bold text-blue-800 hover:underline"
          >
            Create an Account
          </Link>
        </div>

        {/* FOOTER */}
        <p className="mt-5 text-center text-[10px] text-gray-500">
          All rights reserved 2025, Arf2 IM.
        </p>

      </div>
    </main>
  );
}
