
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the existing session
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("gb_askme_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("gb_askme_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  // Register a new member
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    localStorage.setItem(
      "gb_askme_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data;
  };

  // Log in an existing member
  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    localStorage.setItem(
      "gb_askme_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data;
  };

  // Log out
  const logout = () => {
    localStorage.removeItem("gb_askme_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
};
