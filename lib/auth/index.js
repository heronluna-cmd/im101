
  const SESSION_KEY = "auth_session";

  // Register a new account through the MySQL API.
  export async function register({
    fullName = "",
    name = "",
    email = "",
    phone = "",
    password = "",
  }) {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: fullName || name,
          email,
          phone,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return {
          ok: false,
          error: data.message || "Unable to create your account.",
        };
      }

      return {
        ok: true,
        customerId: data.customerId,
      };
    } catch (error) {
      console.error("Registration request failed:", error);

      return {
        ok: false,
        error: "Unable to connect to the server. Please try again.",
      };
    }
  }

  export const signup = register;


  // Login through the MySQL API.
  export async function login(email, password) {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return {
          ok: false,
          error: data.message || "Unable to log in.",
        };
      }

      return {
        ok: true,
        user: data.user,
      };
    } catch (error) {
      console.error("Login request failed:", error);

      return {
        ok: false,
        error: "Unable to connect to the server. Please try again.",
      };
    }
  }


  // Log out the current user.
  export function logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(SESSION_KEY);
    }
  }


  // Get the locally stored user information.
  export function getSession() {
    if (typeof window === "undefined") return null;

    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }
