// Simulate a delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const mockAuthService = {
  login: async (email, password) => {
    await delay(1000);
    if (email === "seller@example.com") {
      return {
        _id: "seller123",
        name: "Demo Seller",
        email: "seller@example.com",
        role: "seller",
        token: "mock-jwt-token-seller"
      };
    }
    return {
      _id: "user123",
      name: "Demo User",
      email: email,
      role: "user",
      token: "mock-jwt-token-user"
    };
  },

  register: async (userData) => {
    await delay(1000);
    return {
      _id: "newuser456",
      ...userData,
      role: "user",
      token: "mock-jwt-token-new"
    };
  },

  submitSellerApplication: async (data) => {
    await delay(1500);
    console.log("Seller Application Data:", data);
    return { success: true, message: "Application Submitted Successfully" };
  },

  logout: () => {
    localStorage.removeItem("user");
  }
};

export default mockAuthService;
