import request from "./api";

const notificationService = {
  getNotifications: async (limit = 20) => {
    const response = await request(`/notifications?limit=${limit}`);
    return response;
  },

  getUnreadCount: async () => {
    const response = await request('/notifications/unread-count');
    return response?.data?.count || 0;
  },

  markAsRead: async (notificationId) => {
    const response = await request(`/notifications/${notificationId}/read`, {
      method: 'PATCH'
    });
    return response;
  },

  markAllAsRead: async () => {
    const response = await request('/notifications/mark-all-read', {
      method: 'PATCH'
    });
    return response;
  },

  deleteNotification: async (notificationId) => {
    const response = await request(`/notifications/${notificationId}`, {
      method: 'DELETE'
    });
    return response;
  }
};

export default notificationService;
