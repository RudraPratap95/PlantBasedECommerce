import request from "./api";

const orderService = {
  createOrder: async (orderData) => {
    const res = await request("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    });
    return res.data || res;
  },

  getMyOrders: async () => {
    const res = await request("/orders/myorders");
    return res.data || res;
  },

  getAllOrders: async () => {
    const res = await request("/orders/admin/all");
    return res.data || res;
  },

  updateOrderStatus: async (id, status) => {
    const res = await request(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    return res.data || res;
  },

  deleteOrder: async (id) => {
    const res = await request(`/orders/${id}`, {
      method: "DELETE",
    });
    return res.data || res;
  },

  getOrderById: async (id) => {
    const res = await request(`/orders/${id}`);
    return res.data || res;
  },
};

export default orderService;
