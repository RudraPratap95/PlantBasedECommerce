import request from "./api";

const cartService = {
  getCart: async (userId) => {
    const res = await request(`/cart/user/${userId}`);
    return res.data || res;
  },

  addToCart: async (userId, productId, quantity) => {
    const res = await request("/cart/items", {
      method: "POST",
      body: JSON.stringify({ userId, productId, quantity }),
    });
    return res.data || res;
  },

  updateCartItem: async (itemId, quantity, userId) => {
    const res = await request(`/cart/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity, userId }),
    });
    return res.data || res;
  },

  removeFromCart: async (itemId, userId) => {
    const res = await request(`/cart/items/${itemId}`, {
      method: "DELETE",
      body: JSON.stringify({ userId }),
    });
    return res.data || res;
  },

  clearCart: async (userId) => {
    const res = await request(`/cart/user/${userId}`, {
      method: "DELETE"
    });
    return res.data || res;
  }
};

export default cartService;
