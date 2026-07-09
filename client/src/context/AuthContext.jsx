import { createContext, useState, useEffect } from "react";
import authService from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token on initial load
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const userId = localStorage.getItem("userId");
    const role = localStorage.getItem("role");

    if (token && username) {
      // Fetch full user profile to get avatar and other details
      authService.getMe()
        .then(userData => {
          setUser({
            username: userData.username,
            _id: userData._id,
            id: userData._id,
            role: userData.role,
            avatar: userData.avatar,
            fullName: userData.fullName,
            email: userData.email
          });
        })
        .catch(error => {
          console.error("Failed to fetch user profile:", error);
          // Fallback to basic user info from localStorage
          setUser({ username, _id: userId, id: userId, role });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  /*Previous failed edit cleanup and new implementation*/
  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password);
      // loginUser controller returns { user: {...}, ... }
      // registerUser controller returns { ...user }
      // We need to handle both or just focus on login here.

      const incomingUser = response.user || response; // Handle both structures if needed, but login returns .user
      const incomingUsername = incomingUser.username || response.username;
      const incomingId = incomingUser._id || response._id;
      const incomingRole = incomingUser.role || "user";

      if (response.token || response.accessToken) {
        localStorage.setItem("token", response.token || response.accessToken);
        localStorage.setItem("username", incomingUsername);
        localStorage.setItem("userId", incomingId);
        localStorage.setItem("role", incomingRole);

        setUser({
          username: incomingUsername,
          _id: incomingId,
          id: incomingId,
          role: incomingRole
        });
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    setUser(null);
  };

  const register = async (userData) => {
    // Registration typically doesn't auto-login in this flow, but it could.
    // For now, just return the response.
    return await authService.register(userData);
  };

  const googleLogin = async (token) => {
    try {
      const response = await authService.googleLogin(token);

      const incomingUser = response.user;
      const incomingUsername = incomingUser.username;
      const incomingId = incomingUser._id;
      const incomingRole = incomingUser.role || "user";

      if (response.token || response.accessToken) {
        localStorage.setItem("token", response.token || response.accessToken);
        localStorage.setItem("username", incomingUsername);
        localStorage.setItem("userId", incomingId);
        localStorage.setItem("role", incomingRole);

        setUser({
          username: incomingUsername,
          _id: incomingId,
          id: incomingId,
          role: incomingRole
        });
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, register, googleLogin, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
