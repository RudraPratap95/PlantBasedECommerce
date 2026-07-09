import request from "./api";

const analyticsService = {
  getStats: async () => {
    const response = await request("/analytics/stats");
    return response;
  },
  getSalesChartData: async (period = 7) => {
    const response = await request(`/analytics/sales-chart?period=${period}`);
    return response;
  },
};

export default analyticsService;
