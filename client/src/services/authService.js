import request from "./api";

const authService = {
  login: async (email, password) => {
    const response = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    // Normalize response for AuthContext
    if (response.data) {
      const userData = response.data.user || response.data;
      return {
        ...response.data,
        token: response.data.accessToken || response.data.token,
        username: userData.username
      };
    }
    return response;
  },

  googleLogin: async (token) => {
    const response = await request("/auth/google", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
    // Normalize response for AuthContext
    if (response.data) {
      return {
        ...response.data,
        accessToken: response.data.accessToken,
        token: response.data.accessToken,
        username: response.data.username,
        user: response.data
      };
    }
    return response;
  },

  register: async (userData) => {
    const response = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
    // Normalize response for AuthContext
    if (response.data) {
      return {
        ...response.data,
        token: response.data.accessToken,
        username: response.data.username
      };
    }
    return response;
  },

  getMe: async () => {
    const response = await request("/auth/me");
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await request("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(userData),
    });
    return response.data;
  },

  addAddress: async (address) => {
    const response = await request("/users/address", {
      method: "POST",
      body: JSON.stringify(address),
    });
    return response.data;
  },
};

export default authService;
