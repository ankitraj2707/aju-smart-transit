import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("aju_token"));
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("aju_profile");
    return saved ? JSON.parse(saved) : null;
  });
  // Only start in loading state if there is actually a token to verify
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("aju_token")),
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let isMounted = true;

    axios
      .get(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.data?.profile) {
          setProfile(res.data.data.profile);
          localStorage.setItem(
            "aju_profile",
            JSON.stringify(res.data.data.profile),
          );
        }
      })
      .catch(() => {
        if (!isMounted) return;
        localStorage.removeItem("aju_token");
        localStorage.removeItem("aju_profile");
        setToken(null);
        setProfile(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });
    const { access_token, profile: userProfile } = res.data.data;

    localStorage.setItem("aju_token", access_token);
    localStorage.setItem("aju_profile", JSON.stringify(userProfile));
    setToken(access_token);
    setProfile(userProfile);
    setLoading(false);
    return userProfile;
  };

  const logout = () => {
    localStorage.removeItem("aju_token");
    localStorage.removeItem("aju_profile");
    setToken(null);
    setProfile(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ token, profile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
