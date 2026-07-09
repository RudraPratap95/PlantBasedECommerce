import request from "./api";

const sellerService = {
  applyBecomeSeller: async (sellerData) => {
    const res = await request("/sellers/apply", {
      method: "POST",
      body: JSON.stringify(sellerData),
    });
    return res.data || res;
  },

  getSellerStats: async () => {
    const res = await request("/sellers/stats");
    return res.data || res;
  },

  getSellerOrders: async () => {
    const res = await request("/sellers/orders");
    return res.data || res;
  },

  updateSellerProfile: async (sellerData) => {
    const res = await request("/sellers/profile", {
      method: "PATCH",
      body: JSON.stringify(sellerData),
    });
    return res.data || res;
  },
};

export default sellerService;
