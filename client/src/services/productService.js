import request from "./api";

const productService = {
  getAllProducts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await request(`/products?${query}`);
    return res.data || res;
  },

  getProductById: async (id) => {
    const res = await request(`/products/${id}`);
    return res.data || res;
  },

  getProductsByCategory: async (categoryId) => {
    const res = await request(`/products/category/${categoryId}`);
    return res.data || res;
  },

  searchProducts: async (keyword) => {
    const res = await request(`/products/search?keyword=${keyword}`);
    return res.data || res;
  },

  getSellerProducts: async () => {
    const res = await request("/products/seller/me");
    return res.data || res;
  },

  createProduct: async (productData) => {
    const res = await request("/products", {
      method: "POST",
      body: JSON.stringify(productData),
    });
    return res.data || res;
  },

  updateProduct: async (id, productData) => {
    const res = await request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(productData),
    });
    return res.data || res;
  },

  deleteProduct: async (id) => {
    const res = await request(`/products/${id}`, {
      method: "DELETE",
    });
    return res.data || res;
  },
};

export default productService;
