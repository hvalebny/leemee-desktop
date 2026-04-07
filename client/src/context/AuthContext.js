import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const token = localStorage.getItem("leemee_token");

  const fetchMe = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user);
    } catch (error) {
      localStorage.removeItem("leemee_token");
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMe();
    } else {
      setAuthLoading(false);
    }
  }, []);

  const login = async (emailOrUsername, password) => {
    const res = await api.post("/auth/login", {
      emailOrUsername,
      password,
    });

    localStorage.setItem("leemee_token", res.data.token);
    setUser(res.data.user);

    return res.data;
  };

  const register = async ({ name, username, email, password }) => {
    const res = await api.post("/auth/register", {
      name,
      username,
      email,
      password,
    });

    localStorage.setItem("leemee_token", res.data.token);
    setUser(res.data.user);

    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("leemee_token");
    setUser(null);
  };

  const refreshMe = async () => {
    await fetchMe();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);