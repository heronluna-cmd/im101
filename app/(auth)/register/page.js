"use client";

import { useState } from "react";

import Link from "next/link";
import {
  AuthLayout,
  Field,
  UserIcon,
  MailIcon,
  PhoneIcon,
  LockIcon,
  EyeIcon,
} from "@/components/auth/auth-ui";
import { signup } from "@/lib/auth";

export default function SignupPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    agree: false,
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const update = (key) => (e) =>
    setForm({
      ...form,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });

  const validate = () => {
    const err = {};
    if (!form.fullName.trim()) err.fullName = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Please enter a valid email address.";
    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone)) err.phone = "Please enter a valid phone number.";
    if (form.password.length < 8) err.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) err.confirm = "Passwords do not match.";
    if (!form.agree) err.agree = "You must agree to the Terms of Service and Privacy Policy.";
    return err;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length === 0) {
      const result = signup(form);
      if (!result.ok) {
        setErrors({ email: result.error });
        return;
      }
      setSuccess(true);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-center text-2xl font-extrabold text-gray-900 lg:text-3xl">Create Your Account</h1>
      <p className="mx-auto mt-2 mb-6 max-w-[16rem] text-center text-xs text-gray-500 lg:text-sm">
        Join us and start managing your events seamlessly.
      </p>

      {success ? (
        <div className="rounded-lg bg-white p-4 text-center text-sm text-green-700">
          Account created successfully! 🎉{" "}
          <Link href="/login" className="font-semibold text-violet-700 hover:underline">
            Login now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Field
            label="Full Name"
            icon={<UserIcon />}
            type="text"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={update("fullName")}
            error={errors.fullName}
          />

          <Field
            label="Email Address"
            icon={<MailIcon />}
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={update("email")}
            error={errors.email}
          />

          <Field
            label="Phone Number"
            icon={<PhoneIcon />}
            type="tel"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={update("phone")}
            error={errors.phone}
          />

          <Field
            label="Password"
            icon={<LockIcon />}
            type={showPw ? "text" : "password"}
            placeholder="Create a password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
            right={
              <button type="button" onClick={() => setShowPw(!showPw)} aria-label="Toggle password">
                <EyeIcon off={showPw} />
              </button>
            }
          />

          <Field
            label="Confirm Password"
            icon={<LockIcon />}
            type={showConfirm ? "text" : "password"}
            placeholder="Confirm your password"
            value={form.confirm}
            onChange={update("confirm")}
            error={errors.confirm}
            right={
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label="Toggle confirm password">
                <EyeIcon off={showConfirm} />
              </button>
            }
          />

          <div>
            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={form.agree}
                onChange={update("agree")}
                className="h-4 w-4 rounded border-gray-400 accent-violet-700"
              />
              <span>
                I agree to the{" "}
                <a href="#" className="text-violet-700 hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-violet-700 hover:underline">
                  Privacy Policy
                </a>
              </span>
            </label>
            {errors.agree && <p className="mt-1 text-xs text-red-600">{errors.agree}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-700 py-3 text-sm font-bold text-white transition hover:bg-indigo-800 active:scale-[0.99]"
          >
            Sign Up
          </button>
            
          <p className="text-center text-xs text-gray-500">
            You have already an account?{" "}
            <Link href="/login" className="font-semibold text-violet-700 hover:underline">
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}