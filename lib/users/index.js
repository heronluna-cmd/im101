const USERS_KEY = "auth_users";

export function readUsers() {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

export function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  return readUsers().find((user) => user.email === normalized);
}
