import { createContext, useContext, useState, useEffect } from "react";
import { API_URL } from "../utils/api";

const AuthContext = createContext(null);

async function requestJson(path, method, body) {
  const res = await fetch(`${API_URL}/api/auth/${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function postJson(path, body) {
  return requestJson(path, "POST", body);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Not authenticated");
        setUser(await res.json());
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const signup = async ({ username, name, email, password }) => {
    const { res, data } = await postJson("signup", { username, name, email, password });
    if (!res.ok) throw new Error(data.message || "Signup failed");
    return data;
  };

  const login = async ({ email, password }) => {
    const { res, data } = await postJson("login", { email, password });

    if (!res.ok) {
      const err = new Error(data.message || "Login failed");
      err.needsVerification = data.requiresVerification || false;
      err.email = data.email;
      throw err;
    }

    setUser(data.user);
  };

  const verifyCode = async ({ email, code }) => {
    const { res, data } = await postJson("verify-code", { email, code });
    if (!res.ok) throw new Error(data.message || "Verification failed");
    setUser(data.user);
  };

  const resendCode = async (email) => {
    const { res, data } = await postJson("resend-code", { email });
    if (!res.ok) throw new Error(data.message || "Could not resend code");
    return data.message;
  };

  const forgotPassword = async (email) => {
    const { res, data } = await postJson("forgot-password", { email });
    if (!res.ok) throw new Error(data.message || "Could not send reset code");
    return data.message;
  };

  const resetPassword = async ({ email, code, newPassword }) => {
    const { res, data } = await postJson("reset-password", { email, code, newPassword });
    if (!res.ok) throw new Error(data.message || "Could not reset password");
    return data.message;
  };

  const logout = async () => {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network errors on logout
    }
    setUser(null);
  };

  const updateProfile = async ({ name, username }) => {
    const { res, data } = await requestJson("me", "PATCH", { name, username });
    if (!res.ok) throw new Error(data.message || "Failed to update profile");
    setUser(data);
    return data;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const { res, data } = await postJson("change-password", {
      currentPassword,
      newPassword,
    });
    if (!res.ok) throw new Error(data.message || "Failed to change password");
    return data.message;
  };

  const deleteAccount = async (password) => {
    const { res, data } = await requestJson("me", "DELETE", { password });
    if (!res.ok) throw new Error(data.message || "Failed to delete account");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signup,
        login,
        verifyCode,
        resendCode,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        deleteAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
