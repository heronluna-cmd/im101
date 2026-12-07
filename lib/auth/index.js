// DEV-ONLY placeholder authentication. Replace with a real provider before production.

import { findUserByEmail, readUsers, writeUsers } from "@/lib/users";

const SESSION_KEY = "auth_session";

export function login(email, password) {
  const normalized = email.trim().toLowerCase();
  const user = findUserByEmail(normalized);

  if (!user) return { ok: false, error: "No account was found with this email address." };
  if (user.password !== password) return { ok: false, error: "Incorrect password." };

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email: user.email, name: user.name || "" })
  );
  return { ok: true };
}

export function register({ fullName = "", name = "", email, password }) {
  const normalized = email.trim().toLowerCase();

  if (readUsers().some((user) => user.email === normalized)) {
    return { ok: false, error: "An account with this email address already exists." };
  }

  writeUsers([...readUsers(), { name: name || fullName, email: normalized, password }]);
  return { ok: true };
}

export const signup = register;

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession() {
  if (typeof window === "undefined") return null;

  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}