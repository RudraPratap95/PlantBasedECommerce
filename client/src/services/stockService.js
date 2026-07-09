import request from "./api";

const stockService = {
  getLowStockProducts: async () => {
    const response = await request('/stock/low-stock');
    return response;
  }
};

export default stockService;
