import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

function getStoredToken() {
  const t = localStorage.getItem("token");
  if (!t || t === "undefined" || t === "null") return null;
  return t;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("profile");
      return saved && saved !== "undefined" ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const justLoggedInRef = useRef(false);

  useEffect(() => {
    const activeToken = getStoredToken();

    if (!activeToken) {
      return;
    }

    if (justLoggedInRef.current) {
      justLoggedInRef.current = false;
      return;
    }

    let isMounted = true;

    api
      .get("/auth/me", {
        headers: { Authorization: `Bearer ${activeToken}` },
      })
      .then((res) => {
        if (!isMounted) return;
        const profile = res.data?.data || res.data?.profile || res.data;
        if (profile && typeof profile === "object") {
          setUser(profile);
          localStorage.setItem("profile", JSON.stringify(profile));
        }
      })
      .catch(() => {
        if (!isMounted) return;
        // Clear stale/invalid token so the user is cleanly sent to /login
        localStorage.removeItem("token");
        localStorage.removeItem("profile");
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const payload = res.data?.data || res.data;

    const accessToken =
      payload?.token ||
      payload?.accessToken ||
      payload?.access_token ||
      payload?.session?.access_token;

    const profile = payload?.profile || payload?.user || null;

    if (!accessToken) {
      throw new Error("Login succeeded, but no access token was returned.");
    }

    localStorage.setItem("token", accessToken);
    if (profile) {
      localStorage.setItem("profile", JSON.stringify(profile));
    }

    justLoggedInRef.current = true;
    setToken(accessToken);
    setUser(profile);
    setLoading(false);

    return { token: accessToken, profile };
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("profile");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        profile: user,
        role: user?.role || null,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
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
