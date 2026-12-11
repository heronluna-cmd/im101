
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ---------- UPDATE FORM ---------- */
  const update = (key) => (e) =>
    setForm((current) => ({
      ...current,
      [key]:
        e.target.type === "checkbox"
          ? e.target.checked
          : e.target.value,
    }));

  /* ---------- VALIDATION ---------- */
  const validate = () => {
    const err = {};

    if (!form.fullName.trim()) {
      err.fullName = "Please enter your full name.";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      err.email = "Please enter a valid email address.";
    }

    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone)) {
      err.phone = "Please enter a valid phone number.";
    }

    if (form.password.length < 8) {
      err.password = "Password must be at least 8 characters.";
    }

    if (form.confirm !== form.password) {
      err.confirm = "Passwords do not match.";
    }

    if (!form.agree) {
      err.agree =
        "You must agree to the Terms of Service and Privacy Policy.";
    }

    return err;
  };

  /* ---------- SUBMIT REGISTRATION ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const err = validate();
    setErrors(err);

    if (Object.keys(err).length > 0) return;

    setIsSubmitting(true);

    try {
      const result = await signup(form);

      if (!result.ok) {
        setErrors({ email: result.error });
        return;
      }

      setErrors({});
      setSuccess(true);
    } catch (error) {
      console.error("Registration error:", error);
      setErrors({
        email: "Unable to connect to the server. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {/* HEADING */}
      <div className="mb-6 text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A17B43]">
          Join Eventique
        </p>

        <h1 className="text-2xl font-extrabold text-[#4A211F] lg:text-3xl">
          Create Your Account
        </h1>

        <p className="mx-auto mt-2 max-w-[18rem] text-xs leading-relaxed text-[#89796D] lg:text-sm">
          Join us and start managing your events seamlessly.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}
      {success ? (
        <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-7 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EDE3D5]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6B382B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path d="M5 12l5 5L20 7" />
            </svg>
          </div>

          <h2 className="text-lg font-extrabold text-[#4A211F]">
            Account Created!
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#89796D]">
            Your Eventique account has been created successfully.
            You can now log in and start managing your events.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-block w-full rounded-xl bg-[#4A211F] py-3 text-sm font-bold text-[#FFFDF8] shadow-sm transition hover:bg-[#6B382B]"
          >
            Login Now
          </Link>
        </div>
      ) : (
        /* REGISTRATION FORM */
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          {/* FULL NAME */}
          <Field
            id="fullName"
            label="Full Name"
            icon={<UserIcon />}
            type="text"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={update("fullName")}
            autoComplete="name"
            error={errors.fullName}
          />

          {/* EMAIL */}
          <Field
            id="email"
            label="Email Address"
            icon={<MailIcon />}
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={update("email")}
            autoComplete="email"
            error={errors.email}
          />

          {/* PHONE */}
          <Field
            id="phone"
            label="Phone Number"
            icon={<PhoneIcon />}
            type="tel"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={update("phone")}
            autoComplete="tel"
            error={errors.phone}
          />

          {/* PASSWORD */}
          <Field
            id="password"
            label="Password"
            icon={<LockIcon />}
            type={showPw ? "text" : "password"}
            placeholder="Create a password"
            value={form.password}
            onChange={update("password")}
            autoComplete="new-password"
            error={errors.password}
            right={
              <button
                type="button"
                onClick={() => setShowPw((current) => !current)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="transition hover:text-[#4A211F]"
              >
                <EyeIcon off={showPw} />
              </button>
            }
          />

          {/* CONFIRM PASSWORD */}
          <Field
            id="confirm"
            label="Confirm Password"
            icon={<LockIcon />}
            type={showConfirm ? "text" : "password"}
            placeholder="Confirm your password"
            value={form.confirm}
            onChange={update("confirm")}
            autoComplete="new-password"
            error={errors.confirm}
            right={
              <button
                type="button"
                onClick={() => setShowConfirm((current) => !current)}
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="transition hover:text-[#4A211F]"
              >
                <EyeIcon off={showConfirm} />
              </button>
            }
          />

          {/* TERMS AND CONDITIONS */}
          <div className="pt-1">
            <label className="flex items-start gap-2 text-xs leading-relaxed text-[#6B5B50]">
              <input
                type="checkbox"
                checked={form.agree}
                onChange={update("agree")}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#C6A15B] accent-[#4A211F]"
              />

              <span>
                I agree to the{" "}
                <Link
                  href="/legal#terms"
                  className="font-semibold text-[#6B382B] hover:text-[#A17B43] hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/legal#privacy"
                  className="font-semibold text-[#6B382B] hover:text-[#A17B43] hover:underline"
                >
                  Privacy Policy
                </Link>
              </span>
            </label>

            {errors.agree && (
              <p className="mt-2 text-xs text-red-600" role="alert">
                {errors.agree}
              </p>
            )}
          </div>

          {/* ERROR MESSAGE */}
          {errors.email && (
            <p
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {errors.email}
            </p>
          )}

          {/* SIGN UP BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#4A211F] py-3.5 text-sm font-bold text-[#FFFDF8] shadow-md transition duration-200 hover:bg-[#6B382B] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>

          {/* LOGIN LINK */}
          <p className="pt-2 text-center text-xs text-[#89796D]">
            You already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#6B382B] transition hover:text-[#A17B43] hover:underline"
            >
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
