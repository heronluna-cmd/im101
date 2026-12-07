
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleRegister(e) {
    e.preventDefault();
    setMessage("");

    // CHECK PASSWORD
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      const savedUsers = JSON.parse(
        localStorage.getItem("amariUsers") || "[]"
      );

      const users = Array.isArray(savedUsers) ? savedUsers : [];

      // CHECK DUPLICATE USERNAME
      const existingUser = users.find(
        (user) =>
          user.username.toLowerCase() === username.trim().toLowerCase()
      );

      if (existingUser) {
        setMessage("Username already exists.");
        return;
      }

      // CREATE ACCOUNT
      const newUser = {
        id: Date.now(),
        fullName: fullName.trim(),
        username: username.trim(),
        password: password,
        role: "Cashier",
        createdAt: new Date().toISOString(),
      };

      // SAVE USER
      localStorage.setItem(
        "amariUsers",
        JSON.stringify([...users, newUser])
      );

      setMessage("Registration successful! Redirecting to login...");

      setFullName("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");

      // GO TO LOGIN
      router.push("/login");

    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Unable to create account. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">

      <div className="w-full max-w-[340px] rounded-lg border border-[#e2eee2] bg-[#f1faf0] px-6 py-6 shadow-sm">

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
            Create your account
          </p>
        </div>

        {/* REGISTER FORM */}
        <form onSubmit={handleRegister}>

          {/* FULL NAME */}
          <div className="mb-3">
            <label className="mb-1 block text-[11px] text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          {/* USERNAME */}
          <div className="mb-3">
            <label className="mb-1 block text-[11px] text-gray-700">
              Username
            </label>

            <input
              type="text"
              placeholder="Create a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="mb-1 block text-[11px] text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="mb-4">
            <label className="mb-1 block text-[11px] text-gray-700">
              Confirm Password
            </label>

            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full border-b border-[#dce9dc] bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-gray-400 focus:border-blue-800"
            />
          </div>

          {/* CREATE ACCOUNT */}
          <button
            type="submit"
            className="w-full rounded-md bg-[#153d91] py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#102f70]"
          >
            Create Account
          </button>

          {message && (
            <p className="mt-3 text-center text-[10px] text-blue-800">
              {message}
            </p>
          )}

        </form>

        {/* LOGIN LINK */}
        <div className="mt-5 text-center">
          <p className="text-[11px] text-gray-500">
            Already have an account?
          </p>

          <Link
            href="/login"
            className="mt-1 inline-block text-[11px] font-bold text-blue-800 hover:underline"
          >
            Back to Login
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
